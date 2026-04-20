import { Module } from "@nestjs/common";
import { LinearService } from "./linear/linear.service";
import { GitLabService } from "./gitlab/gitlab.service";
import { DiscordService } from "./discord/discord.service";

@Module({
  providers: [LinearService, GitLabService, DiscordService],
  exports: [LinearService, GitLabService, DiscordService],
})
export class IntegrationsModule {}
