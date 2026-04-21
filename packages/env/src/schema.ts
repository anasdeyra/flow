import { z } from "zod";

/**
 * Global shared environment variables across the monorepo.
 */
export const globalEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().default("sqlite.db"),
  VITE_API_BASE_URL: z.string().default("http://localhost:3001"),
  VITE_FRONTEND_URL: z.string().default("http://localhost:5173"),
  JWT_SECRET: z.string().default("development_secret_keys_only"),
  GITLAB_CLIENT_ID: z.string(),
  GITLAB_CLIENT_SECRET: z.string(),
  GITLAB_CALLBACK_URL: z.string().optional(),
  DISCORD_CLIENT_ID: z.string(),
  DISCORD_CLIENT_SECRET: z.string(),
  DISCORD_CALLBACK_URL: z.string().optional(),
  LINEAR_CLIENT_ID: z.string(),
  LINEAR_CLIENT_SECRET: z.string(),
  LINEAR_CALLBACK_URL: z.string().optional(),
  GOOGLE_GENAI_API_KEY: z.string(),
});

/**
 * Creates and parses app-specific environment variables merged with the global ones.
 * @param appSchema App-specific Zod schema object
 * @param source The source to parse (e.g. process.env or import.meta.env)
 * @returns The strongly-typed environment variables
 */
export function createEnv<T extends z.ZodRawShape>(
  appSchema: T = {} as T,
  source?: Record<string, unknown>,
) {
  const actualSource =
    source || (typeof process !== "undefined" ? process.env : {});
  const finalSchema = globalEnvSchema.extend(appSchema).transform((data) => {
    const apiBase = String(
      data.VITE_API_BASE_URL || "http://localhost:3001",
    ).replace(/\/$/, "");
    const frontendBase = String(
      data.VITE_FRONTEND_URL || "http://localhost:5173",
    ).replace(/\/$/, "");

    return {
      ...data,
      // Provide clean aliases for backend use
      VITE_API_BASE_URL: apiBase,
      VITE_FRONTEND_URL: frontendBase,
      GITLAB_CALLBACK_URL:
        data.GITLAB_CALLBACK_URL || `${apiBase}/api/auth/gitlab/callback`,
      DISCORD_CALLBACK_URL:
        data.DISCORD_CALLBACK_URL || `${apiBase}/api/auth/discord/callback`,
      LINEAR_CALLBACK_URL:
        data.LINEAR_CALLBACK_URL || `${apiBase}/api/auth/linear/callback`,
    };
  });

  const parsed = finalSchema.safeParse(actualSource);

  if (!parsed.success) {
    if (typeof window === "undefined") {
      console.error(
        "❌ Invalid environment variables:",
        parsed.error.flatten().fieldErrors,
      );
    }
    // In browser we might want to just log it if we are in dev
    return source as any; // Fallback to avoid breaking everything if one var is missing in client
  }

  return parsed.data;
}
