import { Injectable, Inject, Logger } from "@nestjs/common";
import { DRIZZLE } from "../../db/db.module";
import { userAiConfig } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema";
import { env } from "@flow/env";
import { encrypt, decrypt, maskSecret } from "../../lib/crypto";
import { AiProvider, ResolvedAiConfig } from "./ai-provider.interface";
import { GeminiProvider } from "./providers/gemini.provider";
import { LmStudioProvider } from "./providers/lmstudio.provider";
import { GenerateContentParameters } from "@google/genai";
import { LLMRespondOpts } from "@lmstudio/sdk";

interface GenerateOptions {
  systemInstruction?: string;
  responseJsonSchema?: Record<string, any>;
  sampling?: {
    temperature?: number;
    topP?: number;
    topK?: number;
  };
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private providers: Map<string, AiProvider> = new Map();

  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
    private gemini: GeminiProvider,
    private lmstudio: LmStudioProvider,
  ) {
    this.providers.set("gemini", gemini);
    this.providers.set("lmstudio", lmstudio);
  }

  async generate(
    userId: number,
    prompt: string,
    options?: GenerateOptions,
  ): Promise<string> {
    const config = await this.resolveConfig(userId);
    if (!config || !config.enabled) {
      throw new Error(
        "AI features are not enabled for your account. Please configure them in Settings.",
      );
    }

    const provider = this.providers.get(config.provider);
    if (!provider) {
      throw new Error(`Provider ${config.provider} not supported`);
    }

    const providerParams = this.resolveParams(config.provider, options);
    return provider.generate(prompt, config, providerParams);
  }

  async testConnection(
    userId: number,
  ): Promise<{ ok: boolean; latencyMs?: number; error?: string }> {
    const start = Date.now();
    const config = await this.resolveConfig(userId);
    if (!config) {
      return { ok: false, error: "AI not configured" };
    }

    const provider = this.providers.get(config.provider);
    if (!provider) {
      return { ok: false, error: "Provider not supported" };
    }

    const result = await provider.test(config);
    return {
      ...result,
      latencyMs: Date.now() - start,
    };
  }

  async getConfig(userId: number) {
    const [config] = await this.db
      .select()
      .from(userAiConfig)
      .where(eq(userAiConfig.userId, userId))
      .limit(1);

    if (!config) {
      return {
        provider: "gemini" as "gemini" | "lmstudio",
        enabled: false,
        maskedKey: null,
        lmStudioUrl: "http://localhost:1234/v1",
        model: null,
        isConfigured: false,
      };
    }

    return {
      provider: config.provider as "gemini" | "lmstudio",
      enabled: config.enabled,
      maskedKey: config.encryptedKey
        ? maskSecret(decrypt(config.encryptedKey, env.ENCRYPTION_SECRET))
        : null,
      lmStudioUrl: config.lmStudioUrl,
      model: config.model,
      isConfigured: true,
    };
  }

  async saveConfig(userId: number, dto: any) {
    const encryptedKey = dto.apiKey
      ? encrypt(dto.apiKey, env.ENCRYPTION_SECRET)
      : undefined;

    const [existing] = await this.db
      .select()
      .from(userAiConfig)
      .where(eq(userAiConfig.userId, userId))
      .limit(1);

    // If enabling, validate config
    if (dto.enabled) {
      const providerType = dto.provider || existing?.provider || "gemini";
      const apiKey =
        dto.apiKey ||
        (existing?.encryptedKey
          ? decrypt(existing.encryptedKey, env.ENCRYPTION_SECRET)
          : undefined);
      const lmStudioUrl = dto.lmStudioUrl || existing?.lmStudioUrl || undefined;
      const model = dto.model || existing?.model || undefined;

      const tempConfig: ResolvedAiConfig = {
        provider: providerType as any,
        apiKey,
        lmStudioUrl,
        model,
      };

      if (tempConfig.provider === "gemini" && !tempConfig.apiKey) {
        throw new Error("AI cannot be enabled: Gemini requires an API key");
      }
      if (tempConfig.provider === "lmstudio" && !tempConfig.lmStudioUrl) {
        throw new Error(
          "AI cannot be enabled: LM Studio requires a server URL",
        );
      }

      const provider = this.providers.get(tempConfig.provider);
      const testResult = await provider!.test(tempConfig);
      if (!testResult.ok) {
        throw new Error(`AI cannot be enabled: ${testResult.error}`);
      }
    }

    if (existing) {
      await this.db
        .update(userAiConfig)
        .set({
          enabled: dto.enabled !== undefined ? dto.enabled : existing.enabled,
          provider: dto.provider || existing.provider,
          encryptedKey: encryptedKey || existing.encryptedKey,
          lmStudioUrl:
            dto.lmStudioUrl !== undefined
              ? dto.lmStudioUrl
              : existing.lmStudioUrl,
          model: dto.model !== undefined ? dto.model : existing.model,
          updatedAt: new Date(),
        })
        .where(eq(userAiConfig.userId, userId));
    } else {
      await this.db.insert(userAiConfig).values({
        userId,
        enabled: dto.enabled || false,
        provider: dto.provider || "gemini",
        encryptedKey: encryptedKey || null,
        lmStudioUrl: dto.lmStudioUrl || null,
        model: dto.model || null,
      });
    }
  }

  async generateStandup(
    userId: number,
    issues: any[],
    context?: string,
  ): Promise<string> {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [settingsRow] = await this.db
      .select()
      .from(schema.integrationSettings)
      .where(
        and(
          eq(schema.integrationSettings.userId, userId),
          eq(schema.integrationSettings.provider, "linear"),
        ),
      )
      .limit(1);

    const settings = settingsRow?.settings
      ? JSON.parse(settingsRow.settings)
      : {
          statusMapping: {
            todo: ["todo", "unstarted", "backlog"],
            inProgress: ["progress", "review", "started"],
            done: ["done", "completed", "canceled"],
          },
        };

    const isConfigured = !!settingsRow?.settings;
    const mapping = settings.statusMapping;

    const matchStatus = (status: string, list: string[]) => {
      const s = status.toLowerCase();
      if (isConfigured) {
        return list.some((item: string) => item.toLowerCase() === s);
      }
      return list.some((item: string) => s.includes(item.toLowerCase()));
    };

    const done = issues.filter(
      (i) =>
        matchStatus(i.status, mapping.done) &&
        new Date(i.createdAt) >= yesterday,
    );
    const inProgress = issues.filter((i) =>
      matchStatus(i.status, mapping.inProgress),
    );
    const blockers = issues.filter(
      (i) =>
        i.status.toLowerCase().includes("blocked") ||
        (matchStatus(i.status, mapping.inProgress) &&
          new Date(i.createdAt) < yesterday),
    );

    const prompt = `You are a helpful engineering assistant. Generate a concise daily standup update in Markdown based on the following Linear issues.

Rules:
- Use exactly these three sections: ## ✅ Done, ## 🔄 In Progress, ## 🚧 Blockers
- Each item should be a bullet: "- [IDENTIFIER] Title"
- If a section is empty, write "- Nothing to report"
- Keep it factual and terse — no filler words
- Return ONLY the Markdown, no preamble
${context ? `\nExtra Context provided by user:\n${context}\n` : ""}
Done (last 24h):
${done.length ? done.map((i) => `- [${i.identifier}] ${i.title}`).join("\n") : "none"}

In Progress:
${inProgress.length ? inProgress.map((i) => `- [${i.identifier}] ${i.title} (${i.status})`).join("\n") : "none"}

Potential Blockers:
${blockers.length ? blockers.map((i) => `- [${i.identifier}] ${i.title} (stagnant in ${i.status})`).join("\n") : "none"}`;

    return this.generate(userId, prompt);
  }

  async triageMR(
    userId: number,
    diff: string,
    mrDescription: string,
  ): Promise<{ summary: string; risks: string[]; draftComment: string }> {
    const truncatedDiff = diff.slice(0, 8000);

    const prompt = `You are a senior code reviewer. Analyze this merge request and return a JSON object with exactly these keys: "summary" (string), "risks" (array of strings), "draftComment" (string).

Rules:
- summary: 1-2 sentences on what the MR does
- risks: up to 5 short risk items (empty array if none)
- draftComment: a professional, ready-to-submit approval comment
- Return ONLY valid JSON, no markdown fences, no extra text

MR Description:
${mrDescription || "(no description provided)"}

Diff (truncated to 8k chars):
${truncatedDiff}`;

    const raw = await this.generate(userId, prompt);

    try {
      const jsonStart = raw.indexOf("{");
      const jsonEnd = raw.lastIndexOf("}") + 1;
      return JSON.parse(raw.slice(jsonStart, jsonEnd));
    } catch {
      return {
        summary: raw.slice(0, 200),
        risks: [],
        draftComment: "LGTM! Thanks for the contribution.",
      };
    }
  }

  async parseTask(
    userId: number,
    rawText: string,
  ): Promise<{ title: string; description: string }> {
    const prompt = `Extract a concise issue title and description from the following text. Return ONLY a JSON object with keys "title" (string, max 80 chars) and "description" (string). No markdown fences.

Text:
${rawText.slice(0, 2000)}`;

    const raw = await this.generate(userId, prompt);

    try {
      const jsonStart = raw.indexOf("{");
      const jsonEnd = raw.lastIndexOf("}") + 1;
      return JSON.parse(raw.slice(jsonStart, jsonEnd));
    } catch {
      const firstLine = rawText.split("\n")[0].slice(0, 80);
      return { title: firstLine, description: rawText };
    }
  }

  async getStatus(userId: number) {
    const [config] = await this.db
      .select()
      .from(userAiConfig)
      .where(eq(userAiConfig.userId, userId))
      .limit(1);

    return {
      enabled: config?.enabled ?? false,
      provider: config?.provider || null,
    };
  }

  private async resolveConfig(
    userId: number,
  ): Promise<(ResolvedAiConfig & { enabled: boolean }) | null> {
    const [config] = await this.db
      .select()
      .from(userAiConfig)
      .where(eq(userAiConfig.userId, userId))
      .limit(1);

    if (!config) return null;

    return {
      provider: config.provider as "gemini" | "lmstudio",
      enabled: config.enabled,
      apiKey: config.encryptedKey
        ? decrypt(config.encryptedKey, env.ENCRYPTION_SECRET)
        : undefined,
      lmStudioUrl: config.lmStudioUrl || undefined,
      model: config.model || undefined,
    };
  }

  private resolveParams(
    provider: string,
    options?: GenerateOptions,
  ): Partial<LLMRespondOpts | GenerateContentParameters> {
    if (!options) return {};

    if (provider === "lmstudio") {
      return {
        temperature: options.sampling?.temperature,
        topPSampling: options.sampling?.topP,
        topKSampling: options.sampling?.topK,
        structured: options.responseJsonSchema
          ? { type: "json", jsonSchema: options.responseJsonSchema }
          : undefined,
        // We pass this through so the provider can prepend it as a system message
        systemInstruction: options.systemInstruction,
      } as any;
    }

    if (provider === "gemini") {
      return {
        systemInstruction: options.systemInstruction,
        generationConfig: {
          temperature: options.sampling?.temperature,
          topP: options.sampling?.topP,
          topK: options.sampling?.topK,
          responseSchema: options.responseJsonSchema,
          responseMimeType: options.responseJsonSchema
            ? "application/json"
            : undefined,
        },
      } as Partial<GenerateContentParameters>;
    }

    return {};
  }
}
