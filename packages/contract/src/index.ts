import { initContract } from "@ts-rest/core";
import { authContract, UserSchema } from "./auth";
import { linearContract } from "./integrations/linear";
import { geminiContract } from "./integrations/gemini";
import { aiContract } from "./integrations/ai";
import { gitlabContract } from "./integrations/gitlab";

const c = initContract();

export { UserSchema };

export const contract = c.router({
  auth: authContract,
  integrations: c.router({
    linear: linearContract,
    gemini: geminiContract,
    ai: aiContract,
    gitlab: gitlabContract,
  }),
});
