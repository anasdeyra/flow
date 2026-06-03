import { Injectable, Inject, Logger } from "@nestjs/common";
import { Gitlab } from "@gitbeaker/rest";
import { DRIZZLE } from "../../db/db.module";
import { accounts, issueGitLinks } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import * as schema from "../../db/schema";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { decrypt } from "../../lib/crypto";
import { env } from "@flow/env";

@Injectable()
export class GitLabService {
  private readonly logger = new Logger(GitLabService.name);

  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
  ) {}

  private async getAccount(userId: number) {
    const [account] = await this.db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.provider, "gitlab")))
      .limit(1);

    if (!account?.accessToken) {
      throw new Error("GitLab account not linked. Please sign in with GitLab.");
    }
    return account;
  }

  async getClient(userId: number): Promise<Gitlab> {
    const account = await this.getAccount(userId);
    const token = decrypt(account.accessToken!, env.ENCRYPTION_SECRET);
    return new Gitlab({ token });
  }

  async getUsername(userId: number): Promise<string> {
    const gitlab = await this.getClient(userId);
    const user = await gitlab.Users.showCurrentUser();
    return user.username;
  }

  async getMRsForReview(userId: number) {
    const settings = await this.getSettings(userId);
    const selectedProjectIds = settings.selectedProjectIds || [];

    const gitlab = await this.getClient(userId);
    const user = await gitlab.Users.showCurrentUser();
    const approvedByIds = ["None"] as string[] | number[];
    const getMergeRequestsQuery = {
      state: "opened",
      perPage: 100,
      reviewerId: user.id,
      scope: "all",
      projectIds: selectedProjectIds,
      approvedByIds,
    };
    // @ts-expect-error approvedByIds only accepts numbers but we need to pass "Any" approved MRs
    const unapprovedMrs = await gitlab.MergeRequests.all(getMergeRequestsQuery);
    approvedByIds[0] = user.id;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    // @ts-expect-error approvedByIds only accepts numbers but we need to pass "None" to get unapproved MRs
    const approvedMrs = await gitlab.MergeRequests.all(getMergeRequestsQuery);

    const combinedMrs = [
      ...unapprovedMrs.map((mr) => ({ ...mr, isApproved: false })),
      ...approvedMrs.map((mr) => ({ ...mr, isApproved: true })),
    ].map((mr) => ({
      id: mr.id,
      iid: mr.iid,
      title: mr.title,
      projectId: mr.project_id,
      projectName:
        (mr as any).references?.full?.split("!")[0] ?? String(mr.project_id),
      webUrl: mr.web_url,
      authorName: (mr.author as any)?.name ?? "Unknown",
      authorAvatarUrl: (mr.author as any)?.avatar_url ?? null,
      createdAt: mr.created_at,
      pipelineStatus: (mr as any).head_pipeline?.status ?? null,
      labels: ((mr.labels as any[]) || []).map((l) =>
        typeof l === "string" ? l : l.name,
      ),
      hasConflicts: (mr as any).has_conflicts ?? false,
      userNotesCount: (mr as any).user_notes_count ?? 0,
      upvotes: (mr as any).upvotes ?? 0,
      isDraft: (mr as any).draft ?? (mr as any).work_in_progress ?? false,
      isApproved: mr.isApproved,
      hasUnresolvedThreads: !mr.blocking_discussions_resolved,
      sourceBranch: mr.source_branch,
      targetBranch: mr.target_branch,
    }));

    return combinedMrs;
  }

  async getMRDiff(
    userId: number,
    projectId: number,
    mrIid: number,
  ): Promise<string> {
    const gitlab = await this.getClient(userId);
    const changes = await gitlab.MergeRequests.allDiffs(projectId, mrIid);
    return changes
      .map((c: any) => `--- ${c.old_path}\n+++ ${c.new_path}\n${c.diff}`)
      .join("\n\n");
  }

  async getProjects(userId: number) {
    const gitlab = await this.getClient(userId);
    const projects = await gitlab.Projects.all({
      membership: true,
      perPage: 50,
    });

    return projects.map((p) => ({
      id: p.id,
      name: p.name,
      nameWithNamespace: p.name_with_namespace,
      defaultBranch: (p as any).default_branch ?? null,
      lastActivityAt: p.last_activity_at ?? null,
    }));
  }

  async getBranches(userId: number, projectId: number) {
    const gitlab = await this.getClient(userId);
    const project = await gitlab.Projects.show(projectId);
    const defaultBranch = (project as any).default_branch ?? "main";
    const branches = await gitlab.Branches.all(projectId, { perPage: 100 });

    return branches.map((b) => ({
      name: b.name,
      isDefault: b.name === defaultBranch,
    }));
  }

  async createDraftMR(
    userId: number,
    projectId: number,
    sourceBranch: string,
    title: string,
    description: string,
    linearIssueId: string,
  ) {
    const gitlab = await this.getClient(userId);
    const project = await gitlab.Projects.show(projectId);
    const targetBranch = (project as any).default_branch ?? "main";

    const mr = await gitlab.MergeRequests.create(
      projectId,
      sourceBranch,
      targetBranch,
      `Draft: ${title}`,
      { description } as any,
    );

    await this.db.insert(issueGitLinks).values({
      userId,
      linearIssueId,
      gitlabProjectId: projectId,
      gitlabMrIid: mr.iid,
      branchName: sourceBranch,
    });

    return {
      mrIid: mr.iid,
      webUrl: mr.web_url,
      branchName: sourceBranch,
    };
  }

  async approveMR(userId: number, projectId: number, mrIid: number) {
    const gitlab = await this.getClient(userId);
    await (gitlab.MergeRequestApprovals as any).approve(projectId, mrIid);
    return { success: true };
  }

  async requestChangesMR(
    userId: number,
    projectId: number,
    mrIid: number,
    comment: string,
  ) {
    const gitlab = await this.getClient(userId);
    await gitlab.MergeRequestNotes.create(projectId, mrIid, comment);
    return { success: true };
  }

  async getIssueLinks(userId: number) {
    const links = await this.db
      .select()
      .from(issueGitLinks)
      .where(eq(issueGitLinks.userId, userId));

    try {
      const gitlab = await this.getClient(userId);
      return Promise.all(
        links.map(async (link) => {
          try {
            const mr = await gitlab.MergeRequests.show(
              link.gitlabProjectId,
              link.gitlabMrIid,
            );
            const pipeline = (mr as any).head_pipeline;
            return {
              id: link.id,
              linearIssueId: link.linearIssueId,
              gitlabProjectId: link.gitlabProjectId,
              gitlabMrIid: link.gitlabMrIid,
              branchName: link.branchName,
              mrWebUrl: mr.web_url,
              mrStatus: mr.state,
              pipelineStatus: pipeline?.status ?? null,
            };
          } catch {
            return {
              id: link.id,
              linearIssueId: link.linearIssueId,
              gitlabProjectId: link.gitlabProjectId,
              gitlabMrIid: link.gitlabMrIid,
              branchName: link.branchName,
              mrWebUrl: undefined,
              mrStatus: undefined,
              pipelineStatus: null,
            };
          }
        }),
      );
    } catch {
      return links.map((l) => ({
        ...l,
        mrWebUrl: undefined,
        mrStatus: undefined,
        pipelineStatus: null,
      }));
    }
  }

  async getSettings(userId: number) {
    const [existing] = await this.db
      .select()
      .from(schema.integrationSettings)
      .where(
        and(
          eq(schema.integrationSettings.userId, userId),
          eq(schema.integrationSettings.provider, "gitlab"),
        ),
      )
      .limit(1);

    if (!existing?.settings) {
      return {
        selectedProjectIds: [],
      };
    }

    return JSON.parse(existing.settings);
  }

  async saveSettings(userId: number, settings: any) {
    const [existing] = await this.db
      .select()
      .from(schema.integrationSettings)
      .where(
        and(
          eq(schema.integrationSettings.userId, userId),
          eq(schema.integrationSettings.provider, "gitlab"),
        ),
      )
      .limit(1);

    const settingsJson = JSON.stringify(settings);

    if (existing) {
      await this.db
        .update(schema.integrationSettings)
        .set({
          settings: settingsJson,
          updatedAt: new Date(),
        })
        .where(eq(schema.integrationSettings.id, existing.id));
    } else {
      await this.db.insert(schema.integrationSettings).values({
        userId,
        provider: "gitlab",
        settings: settingsJson,
      });
    }

    return { success: true };
  }

  async handleWebhook(payload: any) {
    console.log("GitLab Webhook received:", payload);
  }
}
