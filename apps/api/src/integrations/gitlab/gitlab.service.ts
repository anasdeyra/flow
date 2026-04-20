import { Injectable, Inject } from "@nestjs/common";
import { Gitlab } from "@gitbeaker/rest";
import { DRIZZLE } from "../../db/db.module";
import { accounts } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import * as schema from "../../db/schema";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

@Injectable()
export class GitLabService {
  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
  ) {}

  async getClient(userId: number): Promise<Gitlab> {
    const [account] = await this.db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.provider, "gitlab")))
      .limit(1);

    if (!account?.accessToken) {
      throw new Error("GitLab account not linked or missing access token");
    }

    return new Gitlab({
      oauthToken: account.accessToken,
    });
  }

  async handleWebhook(payload: any) {
    // TODO: Implement webhook logic for GitLab
    console.log("GitLab Webhook received:", payload);
  }
}
