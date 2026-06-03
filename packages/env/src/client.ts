import { clientSchema } from "./schema.js";

// Vite injects VITE_-prefixed vars into import.meta.env at build time.
// This interface avoids `as any` while keeping the package free of vite/client deps.
interface ImportMetaWithEnv extends ImportMeta {
  readonly env: Record<string, string | undefined>;
}

const _source: Record<string, string | undefined> =
  (import.meta as ImportMetaWithEnv).env ?? {};

const _result = clientSchema.safeParse(_source);

if (!_result.success) {
  console.warn(
    "⚠️ Invalid client environment variables:",
    _result.error.flatten().fieldErrors,
  );
}

export const env = _result.success ? _result.data : clientSchema.parse({});

export type { ClientEnv } from "./schema.js";
export { clientSchema } from "./schema.js";
