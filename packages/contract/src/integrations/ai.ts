import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

const AiProviderSchema = z.enum(["gemini", "lmstudio"]);

const MaskedAiConfigSchema = z.object({
  provider: AiProviderSchema,
  enabled: z.boolean(),
  maskedKey: z.string().nullable(), // "***...abc" or null if not set
  lmStudioUrl: z.string().nullable(),
  model: z.string().nullable(),
  isConfigured: z.boolean(),
});

export const aiContract = c.router({
  generate: {
    method: "POST",
    path: "/integrations/ai/generate",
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
    summary: "Generate content using the user's configured AI provider",
  },
  getConfig: {
    method: "GET",
    path: "/integrations/ai/config",
    responses: {
      200: MaskedAiConfigSchema,
      401: z.object({ message: z.string() }),
    },
    summary: "Get the user's current AI provider configuration (masked)",
  },
  saveConfig: {
    method: "PATCH",
    path: "/integrations/ai/config",
    body: z.object({
      enabled: z.boolean().optional(),
      provider: AiProviderSchema.optional(),
      apiKey: z.string().optional(),
      lmStudioUrl: z.string().optional(),
      model: z.string().optional(),
    }),
    responses: {
      200: z.object({ success: z.boolean() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Save or update the user's AI provider configuration",
  },
  testConnection: {
    method: "POST",
    path: "/integrations/ai/test",
    body: z.object({}),
    responses: {
      200: z.object({
        ok: z.boolean(),
        latencyMs: z.number().optional(),
        error: z.string().optional(),
      }),
      401: z.object({ message: z.string() }),
    },
    summary: "Test connectivity with the user's current AI configuration",
  },
  getStatus: {
    method: "GET",
    path: "/integrations/ai/status",
    responses: {
      200: z.object({
        enabled: z.boolean(),
        provider: z.string().nullable(),
      }),
      401: z.object({ message: z.string() }),
    },
    summary: "Check if AI features are enabled for the current user",
  },
  generateStandup: {
    method: "POST",
    path: "/integrations/ai/standup",
    body: z.object({
      issues: z.array(
        z.object({
          id: z.string(),
          identifier: z.string(),
          title: z.string(),
          status: z.string(),
          priority: z.number(),
          createdAt: z.string(),
        }),
      ),
      context: z.string().optional(),
    }),
    responses: {
      200: z.object({ markdown: z.string() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Generate a standup update from the user's Linear issues",
  },
  triageMR: {
    method: "POST",
    path: "/integrations/ai/triage-mr",
    body: z.object({
      diff: z.string(),
      mrDescription: z.string(),
    }),
    responses: {
      200: z.object({
        summary: z.string(),
        risks: z.array(z.string()),
        draftComment: z.string(),
      }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "AI triage of a merge request diff",
  },
  parseTask: {
    method: "POST",
    path: "/integrations/ai/parse-task",
    body: z.object({ rawText: z.string() }),
    responses: {
      200: z.object({
        title: z.string(),
        description: z.string(),
      }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary:
      "Parse raw text (e.g. a Slack message) into a structured issue title + description",
  },
});
