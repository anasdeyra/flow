import { Injectable, Logger } from "@nestjs/common";
import { GoogleGenAI, GenerateContentParameters } from "@google/genai";
import { AiProvider, ResolvedAiConfig } from "../ai-provider.interface";

@Injectable()
export class GeminiProvider implements AiProvider {
  private readonly logger = new Logger(GeminiProvider.name);
  name = "gemini";

  async generate(
    prompt: string,
    config: ResolvedAiConfig,
    providerParams?: Partial<GenerateContentParameters>,
  ): Promise<string> {
    if (!config.apiKey) {
      throw new Error("Gemini API key is missing");
    }

    try {
      const genAI = new GoogleGenAI({ apiKey: config.apiKey });
      const model = genAI.models.generateContent({
        model: config.model || "gemini-2.5-flash",
        contents: prompt,
        ...providerParams,
      });

      const response = await model;
      return response.text || "";
    } catch (error) {
      this.logger.error("Gemini generation failed", error);
      throw error;
    }
  }

  async test(
    config: ResolvedAiConfig,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!config.apiKey) {
      return { ok: false, error: "API key is missing" };
    }

    try {
      const genAI = new GoogleGenAI({ apiKey: config.apiKey });
      // Simple test call
      await genAI.models.generateContent({
        model: config.model || "gemini-2.5-flash",
        contents: "ping",
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }
}
