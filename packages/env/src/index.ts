import { z } from "zod";
import * as dotenv from "dotenv";

// Load environment variables from .env file into process.env
dotenv.config({ path: [".env.local", ".env"] });

/**
 * Global shared environment variables across the monorepo.
 */
export const globalEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().default("sqlite.db"),
});

/**
 * Creates and parses app-specific environment variables merged with the global ones.
 * @param appSchema App-specific Zod schema object
 * @returns The strongly-typed environment variables
 */
export function createEnv<T extends z.ZodRawShape>(appSchema: T = {} as T) {
  const finalSchema = globalEnvSchema.extend(appSchema);

  const parsed = finalSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "❌ Invalid environment variables:",
      parsed.error.flatten().fieldErrors,
    );
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}
