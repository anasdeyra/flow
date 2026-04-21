import { Module } from "@nestjs/common";
import { LinearService } from "./linear/linear.service";
import { GitLabService } from "./gitlab/gitlab.service";
import { DiscordService } from "./discord/discord.service";
import { GeminiService } from "./gemini/gemini.service";
import { IntegrationsController } from "./integrations.controller";

@Module({
  controllers: [IntegrationsController],
  providers: [LinearService, GitLabService, DiscordService, GeminiService],
  exports: [LinearService, GitLabService, DiscordService, GeminiService],
})
export class IntegrationsModule {}
