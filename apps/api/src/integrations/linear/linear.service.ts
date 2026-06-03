import { Injectable, Inject, Logger } from "@nestjs/common";
import { DRIZZLE } from "../../db/db.module";
import { accounts } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { LinearClient, PaginationSortOrder } from "@linear/sdk";
import * as schema from "../../db/schema";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { env } from "@flow/env";
import axios from "axios";

@Injectable()
export class LinearService {
  private readonly logger = new Logger(LinearService.name);

  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
  ) {}

  /**
   * Get a LinearClient for the given user.
   * Automatically refreshes the OAuth token if it is expired or about to expire.
   */
  async getClient(userId: number): Promise<LinearClient> {
    const [account] = await this.db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.provider, "linear")))
      .limit(1);

    if (!account?.accessToken) {
      throw new Error("Linear account not linked or missing access token");
    }

    // Check if we need to refresh — token expires within 5 minutes
    const bufferSec = 5 * 60;
    const needsRefresh =
      account.expiresAt &&
      account.expiresAt < Math.floor(Date.now() / 1000) + bufferSec;

    if (needsRefresh && account.refreshToken) {
      this.logger.log(`Access token expired for user ${userId}, refreshing…`);
      const freshToken = await this.refreshAccessToken(account);
      return new LinearClient({ accessToken: freshToken });
    }

    // If no expiresAt is stored, try the token; if it fails, attempt refresh
    return new LinearClient({ accessToken: account.accessToken });
  }

  /**
   * Wraps a LinearClient call with automatic token‑refresh on auth errors.
   * Use this instead of calling the client directly.
   */
  private async withRefresh<T>(
    userId: number,
    fn: (client: LinearClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.getClient(userId);
    try {
      return await fn(client);
    } catch (error: any) {
      // Detect auth errors — Linear returns these in nested GraphQL error structures
      const msg: string = error?.message ?? "";
      const isAuthError =
        msg.includes("Authentication required") ||
        msg.includes("not authenticated") ||
        msg.includes("Unauthorized") ||
        error?.response?.status === 401;

      if (!isAuthError) throw error;

      // Attempt refresh
      this.logger.warn(
        `Auth error for user ${userId}, attempting token refresh…`,
      );
      const [account] = await this.db
        .select()
        .from(accounts)
        .where(
          and(eq(accounts.userId, userId), eq(accounts.provider, "linear")),
        )
        .limit(1);

      if (!account?.refreshToken) {
        throw new Error(
          "Linear session expired. Please re-link your Linear account in Settings.",
        );
      }

      const freshToken = await this.refreshAccessToken(account);
      const freshClient = new LinearClient({ accessToken: freshToken });
      return fn(freshClient);
    }
  }

  /**
   * Exchange a refresh token for a new access token via Linear's OAuth endpoint.
   */
  private async refreshAccessToken(
    account: typeof accounts.$inferSelect,
  ): Promise<string> {
    if (!account.refreshToken) {
      throw new Error(
        "No refresh token available. Please re-link your Linear account.",
      );
    }

    try {
      const response = await axios.post(
        "https://api.linear.app/oauth/token",
        new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: account.refreshToken,
          client_id: env.LINEAR_CLIENT_ID,
          client_secret: env.LINEAR_CLIENT_SECRET,
        }).toString(),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        },
      );

      const { access_token, refresh_token, expires_in } = response.data;

      // Persist the new tokens
      await this.db
        .update(accounts)
        .set({
          accessToken: access_token,
          refreshToken: refresh_token ?? account.refreshToken,
          expiresAt: expires_in
            ? Math.floor(Date.now() / 1000) + expires_in
            : null,
        })
        .where(eq(accounts.id, account.id));

      this.logger.log(
        `Successfully refreshed Linear token for account ${account.id}`,
      );
      return access_token;
    } catch (err: any) {
      this.logger.error(
        `Failed to refresh Linear token: ${err?.response?.data?.error ?? err.message}`,
      );
      throw new Error(
        "Linear session expired and could not be refreshed. Please re-link your account.",
      );
    }
  }

  async getTeams(userId: number) {
    return this.withRefresh(userId, async (client) => {
      const org = await client.organization;
      const teams = await client.teams();

      return teams.nodes.map((team) => ({
        id: team.id,
        name: team.name,
        key: team.key,
        organizationName: org.name,
      }));
    });
  }

  async getProjects(userId: number) {
    return this.withRefresh(userId, async (client) => {
      const projects = await client.projects();
      return Promise.all(
        projects.nodes.map(async (project) => {
          const teams = await project.teams();
          return {
            id: project.id,
            name: project.name,
            state: project.state,
            icon: project.icon,
            color: project.color,
            teamIds: teams.nodes.map((t) => t.id),
            teamNames: teams.nodes.map((t) => t.name),
          };
        }),
      );
    });
  }

  async getIssues(userId: number) {
    return this.withRefresh(userId, async (client) => {
      const settings = await this.getSettings(userId);
      const allowedStatuses = Object.values(
        settings.statusMapping,
      ).flat() as string[];

      const me = await client.viewer;

      const issues = await client.issues({
        filter: {
          assignee: { id: { eq: me.id } },
          state: { name: { in: allowedStatuses } },
          ...(settings.teamId ? { team: { id: { eq: settings.teamId } } } : {}),
        },
        sort: { updatedAt: { order: PaginationSortOrder.Descending } },
        first: 100,
      });

      return Promise.all(
        issues.nodes.map(async (issue) => {
          const state = await issue.state;
          const assignee = await issue.assignee;
          const branchName =
            issue.branchName ??
            me.displayName + "-" + issue.identifier.toLocaleLowerCase();
          return {
            url: issue.url,
            id: issue.id,
            identifier: issue.identifier,
            title: issue.title,
            status: state?.name || "Unknown",
            priority: issue.priority,
            createdAt: issue.createdAt.toISOString(),
            branchName,
            assignee: assignee
              ? {
                  id: assignee.id,
                  name: assignee.name,
                  avatarUrl: assignee.avatarUrl,
                }
              : null,
          };
        }),
      );
    });
  }

  async createIssue(userId: number, title: string, description?: string) {
    return this.withRefresh(userId, async (client) => {
      const me = await client.viewer;
      const settings = await this.getSettings(userId);
      const teams = await client.teams();
      const team = settings.teamId
        ? teams.nodes.find((t) => t.id === settings.teamId) || teams.nodes[0]
        : teams.nodes[0];

      if (!team) throw new Error("No Linear team found");

      const states = await team.states();
      const todoState = states.nodes.find(
        (s) => s.name.toLowerCase() === "todo" || s.type === "unstarted",
      );

      const issue = await client.createIssue({
        title,
        description,
        teamId: team.id,
        assigneeId: me.id,
        stateId: todoState?.id,
      });

      const createdIssue = await issue.issue;
      if (!createdIssue) throw new Error("Failed to create issue");

      const state = await createdIssue.state;
      const assignee = await createdIssue.assignee;

      return {
        id: createdIssue.id,
        identifier: createdIssue.identifier,
        title: createdIssue.title,
        status: state?.name ?? "Todo",
        priority: createdIssue.priority,
        createdAt: createdIssue.createdAt.toISOString(),
        assignee: assignee
          ? {
              id: assignee.id,
              name: assignee.name,
              avatarUrl: assignee.avatarUrl,
            }
          : null,
      };
    });
  }

  async updateIssueStatus(userId: number, issueId: string, statusName: string) {
    return this.withRefresh(userId, async (client) => {
      const _issue = await client.issue(issueId);
      const settings = await this.getSettings(userId);
      const teams = await client.teams();
      const team = settings.teamId
        ? teams.nodes.find((t) => t.id === settings.teamId) || teams.nodes[0]
        : teams.nodes[0];

      if (!team) throw new Error("No Linear team found");

      const states = await team.states();
      const target = states.nodes.find(
        (s) => s.name.toLowerCase() === statusName.toLowerCase(),
      );
      if (!target) throw new Error(`Status "${statusName}" not found`);

      await client.updateIssue(issueId, { stateId: target.id });
      return { success: true };
    });
  }

  async handleWebhook(payload: any) {
    // TODO: Implement webhook logic for Linear using SDK types if available
    console.log("Linear Webhook received:", payload);
  }

  async getStatuses(userId: number) {
    return this.withRefresh(userId, async (client) => {
      const settings = await this.getSettings(userId);
      const teams = await client.teams();
      const team = settings.teamId
        ? teams.nodes.find((t) => t.id === settings.teamId) || teams.nodes[0]
        : teams.nodes[0];

      if (!team) return [];

      const states = await team.states();
      return states.nodes.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        color: s.color,
      }));
    });
  }

  async getSettings(userId: number) {
    const [existing] = await this.db
      .select()
      .from(schema.integrationSettings)
      .where(
        and(
          eq(schema.integrationSettings.userId, userId),
          eq(schema.integrationSettings.provider, "linear"),
        ),
      )
      .limit(1);

    if (!existing?.settings) {
      return {
        statusMapping: {
          todo: ["Todo", "Backlog"],
          inProgress: ["In Progress", "In Review", "Review"],
          done: ["Done", "Merged", "Completed"],
        },
        teamId: null,
      };
    }

    const settings = JSON.parse(existing.settings);
    return {
      statusMapping: settings.statusMapping || {
        todo: ["Todo", "Backlog"],
        inProgress: ["In Progress", "In Review", "Review"],
        done: ["Done", "Merged", "Completed"],
      },
      teamId: settings.teamId || null,
    };
  }

  async saveSettings(userId: number, settings: any) {
    const [existing] = await this.db
      .select()
      .from(schema.integrationSettings)
      .where(
        and(
          eq(schema.integrationSettings.userId, userId),
          eq(schema.integrationSettings.provider, "linear"),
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
        provider: "linear",
        settings: settingsJson,
      });
    }

    return { success: true };
  }
}
