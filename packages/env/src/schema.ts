import { z } from "zod";

export const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().default("sqlite.db"),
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
  GOOGLE_GENAI_API_KEY: z.string().optional(),
  ENCRYPTION_SECRET: z
    .string()
    .min(32, "ENCRYPTION_SECRET must be at least 32 characters")
    .default("development_encryption_secret_must_be_32_chars"),
});

export const clientSchema = z.object({
  VITE_API_BASE_URL: z.string().default("http://localhost:3001"),
  VITE_FRONTEND_URL: z.string().default("http://localhost:5173"),
});

const _baseSchema = serverSchema.merge(clientSchema);
type _RawEnv = z.infer<typeof _baseSchema>;

// Callback URLs are optional inputs but always-present strings after derivation
export type Env = Omit<
  _RawEnv,
  "GITLAB_CALLBACK_URL" | "DISCORD_CALLBACK_URL" | "LINEAR_CALLBACK_URL"
> & {
  GITLAB_CALLBACK_URL: string;
  DISCORD_CALLBACK_URL: string;
  LINEAR_CALLBACK_URL: string;
};

export type ClientEnv = z.infer<typeof clientSchema>;

function _deriveCallbackUrls(raw: _RawEnv): Env {
  const api = raw.VITE_API_BASE_URL.replace(/\/$/, "");
  const frontend = raw.VITE_FRONTEND_URL.replace(/\/$/, "");

  return {
    ...raw,
    VITE_API_BASE_URL: api,
    VITE_FRONTEND_URL: frontend,
    GITLAB_CALLBACK_URL:
      raw.GITLAB_CALLBACK_URL ?? `${api}/api/auth/gitlab/callback`,
    DISCORD_CALLBACK_URL:
      raw.DISCORD_CALLBACK_URL ?? `${api}/api/auth/discord/callback`,
    LINEAR_CALLBACK_URL:
      raw.LINEAR_CALLBACK_URL ?? `${api}/api/auth/linear/callback`,
  };
}

/**
 * Parses and validates environment variables against the base schema merged
 * with an optional app-specific extension. Throws on any validation failure.
 */
export function createEnv<T extends z.ZodRawShape = Record<never, never>>(
  appSchema: T,
  source: Record<string, string | undefined>,
): Env & z.infer<z.ZodObject<T>> {
  const merged = _baseSchema.merge(z.object(appSchema));
  const result = merged.safeParse(source);

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors as Record<
      string,
      string[] | undefined
    >;
    const details = Object.entries(fieldErrors)
      .map(([k, v]) => `  ${k}: ${v?.join(", ")}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  const derived = _deriveCallbackUrls(result.data as _RawEnv);
  // Spread result.data first so app-specific fields (T) are present,
  // then overwrite base fields with normalized/derived values.
  return { ...result.data, ...derived } as Env & z.infer<z.ZodObject<T>>;
}
