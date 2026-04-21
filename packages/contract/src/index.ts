import { initContract } from "@ts-rest/core";
import { authContract, UserSchema } from "./auth";
import { linearContract } from "./integrations/linear";
import { geminiContract } from "./integrations/gemini";

const c = initContract();

export { UserSchema };

/**
 * API Contract Definition
 */
export const contract = c.router({
  auth: authContract,
  integrations: {
    linear: linearContract,
    gemini: geminiContract,
  },
});
