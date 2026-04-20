import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-gitlab2";
import { env } from "@flow/env";
import { AuthService } from "../auth.service";

@Injectable()
export class GitLabStrategy extends PassportStrategy(Strategy, "gitlab") {
  constructor(private authService: AuthService) {
    super({
      clientID: env.GITLAB_CLIENT_ID || "placeholder",
      clientSecret: env.GITLAB_CLIENT_SECRET || "placeholder",
      callbackURL: env.GITLAB_CALLBACK_URL,
      baseURL: "https://gitlab.com",
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    const { id, username, emails, avatarUrl, displayName } = profile;

    return this.authService.validateOAuthUser({
      email: emails?.[0]?.value,
      name: displayName || username,
      avatarUrl: avatarUrl,
      provider: "gitlab",
      providerAccountId: id.toString(),
      accessToken,
      refreshToken,
    });
  }
}
