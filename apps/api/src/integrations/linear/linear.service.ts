import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE } from "../../db/db.module";
import { accounts } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { LinearClient } from "@linear/sdk";
import * as schema from "../../db/schema";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

@Injectable()
export class LinearService {
  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
  ) {}

  async getClient(userId: number): Promise<LinearClient> {
    const [account] = await this.db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.provider, "linear")))
      .limit(1);

    if (!account?.accessToken) {
      throw new Error("Linear account not linked or missing access token");
    }

    return new LinearClient({
      accessToken: account.accessToken,
    });
  }

  async getTeams(userId: number) {
    const client = await this.getClient(userId);
    const org = await client.organization;
    const teams = await client.teams();

    return teams.nodes.map((team) => ({
      id: team.id,
      name: team.name,
      key: team.key,
      organizationName: org.name,
    }));
  }

  async getIssues(userId: number) {
    const client = await this.getClient(userId);
    const me = await client.viewer;
    const issues = await me.assignedIssues();

    // Map issues and fetch their state names
    return Promise.all(
      issues.nodes.map(async (issue) => {
        const state = await issue.state;
        return {
          id: issue.id,
          identifier: issue.identifier,
          title: issue.title,
          status: state?.name || "Unknown",
          priority: issue.priority,
          createdAt: issue.createdAt.toISOString(),
        };
      }),
    );
  }

  async handleWebhook(payload: any) {
    // TODO: Implement webhook logic for Linear using SDK types if available
    console.log("Linear Webhook received:", payload);
  }
}
