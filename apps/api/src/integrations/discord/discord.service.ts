import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE } from "../../db/db.module";
import { accounts } from "../../db/schema";
import { eq, and } from "drizzle-orm";
import { REST } from "@discordjs/rest";
import * as schema from "../../db/schema";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

@Injectable()
export class DiscordService {
  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
  ) {}

  async getClient(userId: number): Promise<REST> {
    const [account] = await this.db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.provider, "discord")))
      .limit(1);

    if (!account?.accessToken) {
      throw new Error("Discord account not linked or missing access token");
    }

    // For User OAuth2 tokens, we use 'Bearer' prefix
    return new REST({ version: "10", authPrefix: "Bearer" }).setToken(
      account.accessToken,
    );
  }

  async handleWebhook(payload: any) {
    // TODO: Implement webhook logic for Discord
    console.log("Discord Webhook received:", payload);
  }
}
