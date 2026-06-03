import dotenv from "dotenv";
import path from "node:path";
import { createEnv } from "./schema.js";

// Load .env files before validation — monorepo root is two dirs up from each app.
// Priority (highest wins): local .env.local > root .env.local > root .env
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({
  path: path.resolve(process.cwd(), "../../.env.local"),
  override: true,
});
dotenv.config({ override: true });

export const env = createEnv(
  {},
  process.env as Record<string, string | undefined>,
);

export type { Env, ClientEnv } from "./schema.js";
export { serverSchema, clientSchema, createEnv } from "./schema.js";
