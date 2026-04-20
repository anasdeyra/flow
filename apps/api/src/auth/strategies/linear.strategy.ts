import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-oauth2";
import { env } from "@flow/env";
import { AuthService } from "../auth.service";
import { LinearClient } from "@linear/sdk";

@Injectable()
export class LinearStrategy extends PassportStrategy(Strategy, "linear") {
  constructor(private authService: AuthService) {
    super({
      authorizationURL: "https://linear.app/oauth/authorize",
      tokenURL: "https://api.linear.app/oauth/token",
      clientID: env.LINEAR_CLIENT_ID || "placeholder",
      clientSecret: env.LINEAR_CLIENT_SECRET || "placeholder",
      callbackURL: env.LINEAR_CALLBACK_URL,
      scope: ["read", "write"],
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
    _profile: any,
  ) {
    // Current user is passed in req.user due to AuthGuard('jwt') before AuthGuard('linear')
    const userId = req.user.id;

    const client = new LinearClient({ accessToken });
    const me = await client.viewer;

    const profileData = {
      email: me.email,
      name: me.name,
      avatarUrl: me.avatarUrl,
      provider: "linear",
      providerAccountId: me.id,
      accessToken,
      refreshToken,
      scope: "read,write",
    };

    await this.authService.linkAccount(userId, profileData);
    return profileData;
  }
}
