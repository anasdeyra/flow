import { Controller, Get, UseGuards, Req, Res } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { env } from "@flow/env";

@Controller()
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get("auth/gitlab")
  @UseGuards(AuthGuard("gitlab"))
  async gitlabAuth() {
    // Redirects to GitLab via Passport
  }

  @Get("auth/gitlab/callback")
  @UseGuards(AuthGuard("gitlab"))
  async gitlabAuthRedirect(@Req() req, @Res() res) {
    const { access_token } = await this.authService.login(req.user);
    res.redirect(
      `${env.VITE_FRONTEND_URL}/auth/callback?token=${access_token}`,
    );
  }

  @Get("auth/discord")
  @UseGuards(AuthGuard("jwt"), AuthGuard("discord"))
  async discordLink() {
    // Redirects to Discord via Passport
  }

  @Get("auth/discord/callback")
  @UseGuards(AuthGuard("jwt"), AuthGuard("discord"))
  async discordLinkRedirect(@Res() res) {
    res.redirect(`${env.VITE_FRONTEND_URL}/app/onboarding?linked=discord`);
  }

  @Get("auth/linear")
  @UseGuards(AuthGuard("jwt"), AuthGuard("linear"))
  async linearLink() {
    // Redirects to Linear via Passport
  }

  @Get("auth/linear/callback")
  @UseGuards(AuthGuard("jwt"), AuthGuard("linear"))
  async linearLinkRedirect(@Res() res) {
    res.redirect(`${env.VITE_FRONTEND_URL}/app/onboarding?linked=linear`);
  }

  @TsRestHandler(contract.auth)
  @UseGuards(AuthGuard("jwt"))
  async authHandler(@Req() req): Promise<any> {
    return tsRestHandler(contract.auth, {
      getMe: async () => {
        const user = await this.authService.getUserWithAccounts(req.user.id);
        return {
          status: 200,
          body: user,
        };
      },
      linkManual: async ({ body }) => {
        const result = await this.authService.linkAccountManual(
          req.user.id,
          body.provider,
          body.apiKey,
        );
        return {
          status: 201,
          body: {
            success: true,
            message: result.message,
          },
        };
      },
      unlinkAccount: async ({ body }) => {
        const result = await this.authService.unlinkAccount(
          req.user.id,
          body.provider,
        );
        return {
          status: 200,
          body: {
            success: true,
            message: result.message,
          },
        };
      },
      completeOnboarding: async ({ body }) => {
        await this.authService.completeOnboarding(req.user.id, body.role);
        return {
          status: 200,
          body: { success: true },
        };
      },
      updateRole: async ({ body }) => {
        await this.authService.updateUserRole(req.user.id, body.role);
        return {
          status: 200,
          body: { success: true },
        };
      },
    });
  }
}
