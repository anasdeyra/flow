import { Module } from "@nestjs/common";
import { LinearService } from "./linear/linear.service";
import { GitLabService } from "./gitlab/gitlab.service";
import { DiscordService } from "./discord/discord.service";
import { GeminiService } from "./gemini/gemini.service";
import { LinearController } from "./linear/linear.controller";
import { GeminiController } from "./gemini/gemini.controller";

@Module({
  controllers: [LinearController, GeminiController],
  providers: [LinearService, GitLabService, DiscordService, GeminiService],
  exports: [LinearService, GitLabService, DiscordService, GeminiService],
})
export class IntegrationsModule {}
