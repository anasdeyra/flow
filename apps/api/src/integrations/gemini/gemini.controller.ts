import { Controller, UseGuards, Req } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { GeminiService } from "./gemini.service";

@Controller()
export class GeminiController {
  constructor(private geminiService: GeminiService) {}

  @TsRestHandler(contract.integrations.gemini)
  @UseGuards(AuthGuard("jwt"))
  async geminiHandler(@Req() _req): Promise<any> {
    return tsRestHandler(contract.integrations.gemini, {
      generate: async ({ body }) => {
        try {
          const result = await this.geminiService.generateContent(body.prompt);
          return {
            status: 200,
            body: {
              text: result,
            },
          };
        } catch (error) {
          return {
            status: 400,
            body: {
              message:
                error.message || "Failed to generate content with Gemini",
            },
          };
        }
      },
      getStatus: async () => {
        return {
          status: 200,
          body: {
            enabled: this.geminiService.isEnabled(),
          },
        };
      },
    });
  }
}
