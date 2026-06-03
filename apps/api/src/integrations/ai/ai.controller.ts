import { Controller, UseGuards, Req } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { AiService } from "./ai.service";

@Controller()
export class AiController {
  constructor(private aiService: AiService) {}

  @TsRestHandler(contract.integrations.ai.generate)
  @UseGuards(AuthGuard("jwt"))
  async generate(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.ai.generate,
      async ({ body }) => {
        try {
          const result = await this.aiService.generate(
            req.user.id,
            body.prompt,
          );
          return {
            status: 200 as const,
            body: { text: result },
          };
        } catch (error: any) {
          return {
            status: 400 as const,
            body: { message: error.message || "Unknown error" },
          };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.ai.getConfig)
  @UseGuards(AuthGuard("jwt"))
  async getConfig(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.ai.getConfig, async () => {
      const config = await this.aiService.getConfig(req.user.id);
      return {
        status: 200 as const,
        body: config,
      };
    });
  }

  @TsRestHandler(contract.integrations.ai.saveConfig)
  @UseGuards(AuthGuard("jwt"))
  async saveConfig(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.ai.saveConfig,
      async ({ body }) => {
        try {
          await this.aiService.saveConfig(req.user.id, body);
          return {
            status: 200 as const,
            body: { success: true },
          };
        } catch (error: any) {
          return {
            status: 400 as const,
            body: { message: error.message || "Unknown error" },
          };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.ai.testConnection)
  @UseGuards(AuthGuard("jwt"))
  async testConnection(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.ai.testConnection, async () => {
      const result = await this.aiService.testConnection(req.user.id);
      return {
        status: 200 as const,
        body: result,
      };
    });
  }

  @TsRestHandler(contract.integrations.ai.getStatus)
  @UseGuards(AuthGuard("jwt"))
  async getStatus(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.ai.getStatus, async () => {
      const status = await this.aiService.getStatus(req.user.id);
      return { status: 200 as const, body: status };
    });
  }

  @TsRestHandler(contract.integrations.ai.generateStandup)
  @UseGuards(AuthGuard("jwt"))
  async generateStandup(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.ai.generateStandup,
      async ({ body }) => {
        try {
          const markdown = await this.aiService.generateStandup(
            req.user.id,
            body.issues,
            body.context,
          );
          return { status: 200 as const, body: { markdown } };
        } catch (error: any) {
          return {
            status: 400 as const,
            body: { message: error.message || "Failed to generate standup" },
          };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.ai.triageMR)
  @UseGuards(AuthGuard("jwt"))
  async triageMR(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.ai.triageMR,
      async ({ body }) => {
        try {
          const result = await this.aiService.triageMR(
            req.user.id,
            body.diff,
            body.mrDescription,
          );
          return { status: 200 as const, body: result };
        } catch (error: any) {
          return {
            status: 400 as const,
            body: { message: error.message || "Failed to triage MR" },
          };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.ai.parseTask)
  @UseGuards(AuthGuard("jwt"))
  async parseTask(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.ai.parseTask,
      async ({ body }) => {
        try {
          const result = await this.aiService.parseTask(
            req.user.id,
            body.rawText,
          );
          return { status: 200 as const, body: result };
        } catch (error: any) {
          return {
            status: 400 as const,
            body: { message: error.message || "Failed to parse task" },
          };
        }
      },
    );
  }
}
