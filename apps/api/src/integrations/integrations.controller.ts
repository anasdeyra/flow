import { Controller, UseGuards, Req } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { LinearService } from "./linear/linear.service";

@Controller()
export class IntegrationsController {
  constructor(private linearService: LinearService) {}

  @TsRestHandler(contract.integrations)
  @UseGuards(AuthGuard("jwt"))
  async integrationsHandler(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations, {
      getLinearTeams: async () => {
        try {
          const teams = await this.linearService.getTeams(req.user.id);
          return {
            status: 200,
            body: teams,
          };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to fetch Linear teams",
            },
          };
        }
      },
      getLinearIssues: async () => {
        try {
          const issues = await this.linearService.getIssues(req.user.id);
          return {
            status: 200,
            body: issues,
          };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to fetch Linear issues",
            },
          };
        }
      },
    });
  }
}
