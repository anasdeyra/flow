import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { GenerateContentConfig, GoogleGenAI } from "@google/genai";
import { env } from "@flow/env";

@Injectable()
export class GeminiService implements OnModuleInit {
  private readonly logger = new Logger(GeminiService.name);
  private ai: GoogleGenAI;

  onModuleInit() {
    const apiKey = env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
      this.logger.warn(
        "GOOGLE_GENAI_API_KEY is not defined. Gemini integration will not work.",
      );
      return;
    }

    try {
      this.ai = new GoogleGenAI({ apiKey });
      this.logger.log("Gemini Service initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize Gemini Service", error);
    }
  }

  async generateContent(
    prompt: string,
    config?: GenerateContentConfig,
  ): Promise<string> {
    if (!this.ai) {
      throw new Error("Gemini AI is not initialized. Check API Key.");
    }

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config,
      });

      return response.text || "";
    } catch (error) {
      this.logger.error("Error generating content with Gemini", error);
      throw error;
    }
  }

  getAI() {
    return this.ai;
  }

  isEnabled() {
    return !!this.ai;
  }
}
