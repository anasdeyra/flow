import { GenerateContentParameters } from "@google/genai";
import { LLMRespondOpts } from "@lmstudio/sdk";

export interface ResolvedAiConfig {
  provider: "gemini" | "lmstudio";
  apiKey?: string; // Decrypted
  lmStudioUrl?: string;
  model?: string;
}

export interface AiProvider {
  name: string;
  generate(
    prompt: string,
    config: ResolvedAiConfig,
    providerParams?: Partial<LLMRespondOpts | GenerateContentParameters>,
  ): Promise<string>;
  test(config: ResolvedAiConfig): Promise<{ ok: boolean; error?: string }>;
}
