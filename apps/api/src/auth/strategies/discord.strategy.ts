import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-discord";
import { env } from "@flow/env";
import { AuthService } from "../auth.service";

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, "discord") {
  constructor(private authService: AuthService) {
    super({
      clientID: env.DISCORD_CLIENT_ID || "placeholder",
      clientSecret: env.DISCORD_CLIENT_SECRET || "placeholder",
      callbackURL: env.DISCORD_CALLBACK_URL,
      scope: ["identify", "email"],
      passReqToCallback: true,
    });
  }

  authenticate(req: any, options: any) {
    if (req.query.token) {
      options.state = req.query.token;
    }
    super.authenticate(req, options);
  }

  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    profile: any,
  ) {
    const { id, username, email, avatar } = profile;
    const profileData = {
      email,
      name: username,
      avatarUrl: avatar
        ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`
        : null,
      provider: "discord",
      providerAccountId: id,
      accessToken,
      refreshToken,
    };

    // If request has a user, it's a linking operation
    if (req.user) {
      return this.authService.linkAccount(req.user.id, profileData);
    }

    // Otherwise it's a login operation (though we primarily use GitLab for login)
    return this.authService.validateOAuthUser(profileData);
  }
}
