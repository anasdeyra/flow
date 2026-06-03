import { sqliteTable, text, integer, unique } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").unique(), // Email can be null if not provided by Discord/GitLab initially
  name: text("name"),
  avatarUrl: text("avatar_url"),
  onboardingCompleted: integer("onboarding_completed", { mode: "boolean" })
    .notNull()
    .default(false),
  role: text("role"), // 'dev' | 'manager'
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

export const userAiConfig = sqliteTable("user_ai_config", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id)
    .unique(),
  provider: text("provider").notNull(), // 'gemini' | 'lmstudio'
  encryptedKey: text("encrypted_key"), // AES-256-GCM encrypted API key (Gemini)
  lmStudioUrl: text("lm_studio_url"), // LM Studio base URL (e.g. http://localhost:1234/v1)
  model: text("model"), // optional model override
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

export const accounts = sqliteTable(
  "accounts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    provider: text("provider").notNull(), // 'gitlab', 'discord', 'linear'
    providerAccountId: text("provider_account_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    expiresAt: integer("expires_at"),
    scope: text("scope"),
  },
  (table) => [unique().on(table.provider, table.providerAccountId)],
);

export const status = sqliteTable("status", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(), // e.g., 'linear_sync_last_run'
  value: text("value"),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

export const issueGitLinks = sqliteTable("issue_git_links", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  linearIssueId: text("linear_issue_id").notNull(),
  gitlabProjectId: integer("gitlab_project_id").notNull(),
  gitlabMrIid: integer("gitlab_mr_iid").notNull(),
  branchName: text("branch_name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

export const integrationSettings = sqliteTable(
  "integration_settings",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    provider: text("provider").notNull(), // 'linear', 'gitlab'
    settings: text("settings"), // JSON string
    updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
      () => new Date(),
    ),
  },
  (table) => [unique().on(table.userId, table.provider)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type UserAiConfig = typeof userAiConfig.$inferSelect;
export type NewUserAiConfig = typeof userAiConfig.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Status = typeof status.$inferSelect;
export type NewStatus = typeof status.$inferInsert;
export type IssueGitLink = typeof issueGitLinks.$inferSelect;
export type NewIssueGitLink = typeof issueGitLinks.$inferInsert;
export type IntegrationSettings = typeof integrationSettings.$inferSelect;
export type NewIntegrationSettings = typeof integrationSettings.$inferInsert;
