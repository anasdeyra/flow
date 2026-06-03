import { Injectable, Logger } from "@nestjs/common";
import { AiProvider, ResolvedAiConfig } from "../ai-provider.interface";
import {
  LMStudioClient,
  LLMRespondOpts,
  ChatMessageInput,
} from "@lmstudio/sdk";

@Injectable()
export class LmStudioProvider implements AiProvider {
  private readonly logger = new Logger(LmStudioProvider.name);
  name = "lmstudio";

  private getClient(url: string) {
    // SDK expects ws:// protocol and generally no /v1 suffix
    let baseUrl = url.replace(/\/v1\/?$/, "");
    if (baseUrl.startsWith("http")) {
      baseUrl = baseUrl.replace(/^http/, "ws");
    }
    return new LMStudioClient({ baseUrl });
  }

  async generate(
    prompt: string,
    config: ResolvedAiConfig,
    providerParams?: Partial<LLMRespondOpts> & { systemInstruction?: string },
  ): Promise<string> {
    const url = config.lmStudioUrl || "http://localhost:1234/v1";
    const modelKey = config.model || "default";

    try {
      const client = this.getClient(url);
      const model = await client.llm.model(modelKey);

      const messages: ChatMessageInput[] = [];
      if (providerParams?.systemInstruction) {
        messages.push({
          role: "system",
          content: providerParams.systemInstruction,
        });
      }
      messages.push({ role: "user", content: prompt });

      const prediction = await model.respond(messages, providerParams);

      return prediction.content;
    } catch (error) {
      this.logger.error("LM Studio generation failed", error);
      throw new Error(`LM Studio failed: ${error.message}`);
    }
  }

  async test(
    config: ResolvedAiConfig,
  ): Promise<{ ok: boolean; error?: string }> {
    const url = config.lmStudioUrl || "http://localhost:1234/v1";
    try {
      const client = this.getClient(url);
      // listLoaded is a good health check to verify connection and SDK compatibility
      await client.llm.listLoaded();
      return { ok: true };
    } catch (error) {
      this.logger.error("LM Studio test connection failed", error);
      return {
        ok: false,
        error: `LM Studio unreachable at ${url}: ${error.message}`,
      };
    }
  }
}
