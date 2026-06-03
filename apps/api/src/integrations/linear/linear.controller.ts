import { Controller, UseGuards, Req } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { LinearService } from "./linear.service";

@Controller()
export class LinearController {
  constructor(private linearService: LinearService) {}

  @TsRestHandler(contract.integrations.linear)
  @UseGuards(AuthGuard("jwt"))
  async linearHandler(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.linear, {
      getTeams: async () => {
        try {
          const teams = await this.linearService.getTeams(req.user.id);
          return { status: 200, body: teams };
        } catch (error) {
          return {
            status: 401,
            body: { message: error.message || "Failed to fetch Linear teams" },
          };
        }
      },
      getProjects: async () => {
        try {
          const projects = await this.linearService.getProjects(req.user.id);
          return { status: 200, body: projects };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to fetch Linear projects",
            },
          };
        }
      },
      getIssues: async () => {
        try {
          const issues = await this.linearService.getIssues(req.user.id);
          return { status: 200, body: issues };
        } catch (error) {
          return {
            status: 401,
            body: { message: error.message || "Failed to fetch Linear issues" },
          };
        }
      },
      createIssue: async ({ body }) => {
        try {
          const issue = await this.linearService.createIssue(
            req.user.id,
            body.title,
            body.description,
          );
          return { status: 201, body: issue };
        } catch (error) {
          return {
            status: 400,
            body: { message: error.message || "Failed to create issue" },
          };
        }
      },
      updateIssueStatus: async ({ params, body }) => {
        try {
          const result = await this.linearService.updateIssueStatus(
            req.user.id,
            params.id,
            body.status,
          );
          return { status: 200, body: result };
        } catch (error) {
          return {
            status: 400,
            body: { message: error.message || "Failed to update issue status" },
          };
        }
      },
      getStatuses: async () => {
        try {
          const statuses = await this.linearService.getStatuses(req.user.id);
          return { status: 200, body: statuses };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to fetch Linear statuses",
            },
          };
        }
      },
      getSettings: async () => {
        try {
          const settings = await this.linearService.getSettings(req.user.id);
          return { status: 200, body: settings };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to fetch Linear settings",
            },
          };
        }
      },
      updateSettings: async ({ body }) => {
        try {
          const result = await this.linearService.saveSettings(
            req.user.id,
            body,
          );
          return { status: 200, body: result };
        } catch (error) {
          return {
            status: 401,
            body: {
              message: error.message || "Failed to update Linear settings",
            },
          };
        }
      },
    });
  }
}
