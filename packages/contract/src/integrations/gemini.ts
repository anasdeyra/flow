import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

export const geminiContract = c.router({
  generate: {
    method: "POST",
    path: "/integrations/gemini/generate",
    body: z.object({
      prompt: z.string().min(1),
    }),
    responses: {
      200: z.object({
        text: z.string(),
      }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Generate content using Google Gemini",
  },
  getStatus: {
    method: "GET",
    path: "/integrations/gemini/status",
    responses: {
      200: z.object({
        enabled: z.boolean(),
      }),
    },
    summary: "Check if Gemini AI features are enabled",
  },
});
