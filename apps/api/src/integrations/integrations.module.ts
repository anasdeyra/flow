import { Module } from "@nestjs/common";
import { LinearService } from "./linear/linear.service";
import { GitLabService } from "./gitlab/gitlab.service";
import { DiscordService } from "./discord/discord.service";
import { GeminiService } from "./gemini/gemini.service";
import { AiService } from "./ai/ai.service";
import { GeminiProvider } from "./ai/providers/gemini.provider";
import { LmStudioProvider } from "./ai/providers/lmstudio.provider";
import { LinearController } from "./linear/linear.controller";
import { GitLabController } from "./gitlab/gitlab.controller";
import { GeminiController } from "./gemini/gemini.controller";
import { AiController } from "./ai/ai.controller";

@Module({
  controllers: [
    LinearController,
    GitLabController,
    GeminiController,
    AiController,
  ],
  providers: [
    LinearService,
    GitLabService,
    DiscordService,
    GeminiService,
    AiService,
    GeminiProvider,
    LmStudioProvider,
  ],
  exports: [
    LinearService,
    GitLabService,
    DiscordService,
    GeminiService,
    AiService,
  ],
})
export class IntegrationsModule {}
