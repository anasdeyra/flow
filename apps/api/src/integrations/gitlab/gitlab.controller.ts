import { Controller, UseGuards, Req } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { contract } from "@flow/contract";
import { tsRestHandler, TsRestHandler } from "@ts-rest/nest";
import { GitLabService } from "./gitlab.service";

@Controller()
export class GitLabController {
  constructor(private gitlabService: GitLabService) {}

  @TsRestHandler(contract.integrations.gitlab.getMRsForReview)
  @UseGuards(AuthGuard("jwt"))
  async getMRsForReview(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.getMRsForReview,
      async () => {
        try {
          const mrs = await this.gitlabService.getMRsForReview(req.user.id);
          return { status: 200 as const, body: mrs };
        } catch (error: any) {
          return { status: 401 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.getMRDiff)
  @UseGuards(AuthGuard("jwt"))
  async getMRDiff(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.getMRDiff,
      async ({ params }) => {
        try {
          const diff = await this.gitlabService.getMRDiff(
            req.user.id,
            params.projectId,
            params.mrIid,
          );
          return { status: 200 as const, body: { diff } };
        } catch (error: any) {
          return { status: 401 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.getProjects)
  @UseGuards(AuthGuard("jwt"))
  async getProjects(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.gitlab.getProjects, async () => {
      try {
        const projects = await this.gitlabService.getProjects(req.user.id);
        return { status: 200 as const, body: projects };
      } catch (error: any) {
        return { status: 401 as const, body: { message: error.message } };
      }
    });
  }

  @TsRestHandler(contract.integrations.gitlab.getBranches)
  @UseGuards(AuthGuard("jwt"))
  async getBranches(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.getBranches,
      async ({ params }) => {
        try {
          const branches = await this.gitlabService.getBranches(
            req.user.id,
            params.projectId,
          );
          return { status: 200 as const, body: branches };
        } catch (error: any) {
          return { status: 401 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.createDraftMR)
  @UseGuards(AuthGuard("jwt"))
  async createDraftMR(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.createDraftMR,
      async ({ body }) => {
        try {
          const result = await this.gitlabService.createDraftMR(
            req.user.id,
            body.projectId,
            body.sourceBranch,
            body.title,
            body.description,
            body.linearIssueId,
          );
          return { status: 201 as const, body: result };
        } catch (error: any) {
          return { status: 400 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.approveMR)
  @UseGuards(AuthGuard("jwt"))
  async approveMR(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.approveMR,
      async ({ params }) => {
        try {
          const result = await this.gitlabService.approveMR(
            req.user.id,
            params.projectId,
            params.mrIid,
          );
          return { status: 200 as const, body: result };
        } catch (error: any) {
          return { status: 400 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.requestChangesMR)
  @UseGuards(AuthGuard("jwt"))
  async requestChangesMR(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.requestChangesMR,
      async ({ params, body }) => {
        try {
          const result = await this.gitlabService.requestChangesMR(
            req.user.id,
            params.projectId,
            params.mrIid,
            body.comment,
          );
          return { status: 200 as const, body: result };
        } catch (error: any) {
          return { status: 400 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.getIssueLinks)
  @UseGuards(AuthGuard("jwt"))
  async getIssueLinks(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.getIssueLinks,
      async () => {
        try {
          const links = await this.gitlabService.getIssueLinks(req.user.id);
          return { status: 200 as const, body: links };
        } catch (error: any) {
          return { status: 401 as const, body: { message: error.message } };
        }
      },
    );
  }

  @TsRestHandler(contract.integrations.gitlab.getSettings)
  @UseGuards(AuthGuard("jwt"))
  async getSettings(@Req() req): Promise<any> {
    return tsRestHandler(contract.integrations.gitlab.getSettings, async () => {
      try {
        const settings = await this.gitlabService.getSettings(req.user.id);
        return { status: 200 as const, body: settings };
      } catch (error: any) {
        return { status: 401 as const, body: { message: error.message } };
      }
    });
  }

  @TsRestHandler(contract.integrations.gitlab.updateSettings)
  @UseGuards(AuthGuard("jwt"))
  async updateSettings(@Req() req): Promise<any> {
    return tsRestHandler(
      contract.integrations.gitlab.updateSettings,
      async ({ body }) => {
        try {
          const result = await this.gitlabService.saveSettings(
            req.user.id,
            body,
          );
          return { status: 200 as const, body: result };
        } catch (error: any) {
          return { status: 401 as const, body: { message: error.message } };
        }
      },
    );
  }
}
