import { createEnv } from "./schema";

// Export everything from schema for isomorphic use
export * from "./schema";

/**
 * Node-only initialization
 */
function initializeNodeEnv() {
  if (typeof window === "undefined") {
    // Only import these on the server to avoid breaking the browser
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const dotenv = require("dotenv");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("path");

    dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
    dotenv.config({ path: path.resolve(process.cwd(), "../../.env.local") });
    dotenv.config();
  }
}

// Call initialization
initializeNodeEnv();

/**
 * Default environment instance.
 * On server: Uses process.env
 * On client: Uses import.meta.env (injected by Vite)
 */
export const env = createEnv(
  {},
  typeof window === "undefined" ? process.env : (import.meta as any).env || {},
);
