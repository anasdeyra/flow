import { Injectable, Inject } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { DRIZZLE } from "../db/db.module";
import { users, accounts, NewUser, NewAccount } from "../db/schema";
import { eq, and } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "../db/schema";

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private db: BetterSQLite3Database<typeof schema>,
    private jwtService: JwtService,
  ) {}

  async validateOAuthUser(profile: {
    email?: string;
    name?: string;
    avatarUrl?: string;
    provider: string;
    providerAccountId: string;
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    scope?: string;
  }) {
    // 1. Check if account already exists
    const [existingAccount] = await this.db
      .select()
      .from(accounts)
      .where(
        and(
          eq(accounts.provider, profile.provider),
          eq(accounts.providerAccountId, profile.providerAccountId),
        ),
      )
      .limit(1);

    if (existingAccount) {
      // Update tokens if they changed?
      return this.db
        .select()
        .from(users)
        .where(eq(users.id, existingAccount.userId))
        .then((res) => res[0]);
    }

    // 2. Account doesn't exist, check if user exists by email (if email provided)
    let user;
    if (profile.email) {
      [user] = await this.db
        .select()
        .from(users)
        .where(eq(users.email, profile.email))
        .limit(1);
    }

    // 3. Create user if not exists
    if (!user) {
      const newUser: NewUser = {
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.avatarUrl,
      };
      const [insertedUser] = await this.db
        .insert(users)
        .values(newUser)
        .returning();
      user = insertedUser;
    }

    // 4. Create account link
    const newAccount: NewAccount = {
      userId: user.id,
      provider: profile.provider,
      providerAccountId: profile.providerAccountId,
      accessToken: profile.accessToken,
      refreshToken: profile.refreshToken,
      expiresAt: profile.expiresAt,
      scope: profile.scope,
    };
    await this.db.insert(accounts).values(newAccount);

    return user;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async linkAccount(userId: number, profile: any) {
    const newAccount: NewAccount = {
      userId,
      provider: profile.provider,
      providerAccountId: profile.providerAccountId,
      accessToken: profile.accessToken,
      refreshToken: profile.refreshToken,
      expiresAt: profile.expiresAt,
      scope: profile.scope,
    };

    // Check if another user already linked this account
    const [existing] = await this.db
      .select()
      .from(accounts)
      .where(
        and(
          eq(accounts.provider, profile.provider),
          eq(accounts.providerAccountId, profile.providerAccountId),
        ),
      )
      .limit(1);

    if (existing) {
      if (existing.userId !== userId) {
        throw new Error("This account is already linked to another user");
      }
      // Update tokens
      await this.db
        .update(accounts)
        .set(newAccount)
        .where(eq(accounts.id, existing.id));
      return { success: true, message: "Account updated" };
    }

    await this.db.insert(accounts).values(newAccount);
    return { success: true, message: "Account linked" };
  }

  async linkAccountManual(userId: number, provider: string, apiKey: string) {
    if (provider === "linear") {
      const { LinearClient } = await import("@linear/sdk");
      const client = new LinearClient({ apiKey });
      const viewer = await client.viewer;

      return this.linkAccount(userId, {
        provider: "linear",
        providerAccountId: viewer.id,
        email: viewer.email,
        name: viewer.name,
        avatarUrl: viewer.avatarUrl,
        accessToken: apiKey,
      });
    }

    throw new Error(`Manual linking not supported for provider: ${provider}`);
  }

  async getUserWithAccounts(userId: number) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) return null;

    const linkedAccounts = await this.db
      .select({ provider: accounts.provider })
      .from(accounts)
      .where(eq(accounts.userId, userId));

    return {
      ...user,
      accounts: linkedAccounts.map((a) => a.provider),
    };
  }
}
