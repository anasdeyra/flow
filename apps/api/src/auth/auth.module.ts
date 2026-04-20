import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { GitLabStrategy } from "./strategies/gitlab.strategy";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { DiscordStrategy } from "./strategies/discord.strategy";
import { LinearStrategy } from "./strategies/linear.strategy";
import { env } from "@flow/env";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: "7d" },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    GitLabStrategy,
    JwtStrategy,
    DiscordStrategy,
    LinearStrategy,
  ],
  exports: [AuthService],
})
export class AuthModule {}
