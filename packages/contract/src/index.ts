import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

/**
 * Shared Zod Schemas
 */
export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  accounts: z.array(z.string()).optional(),
});

export const AccountSchema = z.object({
  id: z.number(),
  userId: z.number(),
  provider: z.string(),
  providerAccountId: z.string(),
  accessToken: z.string().nullable(),
  refreshToken: z.string().nullable(),
  expiresAt: z.number().nullable(),
  scope: z.string().nullable(),
});

/**
 * API Contract Definition
 */
export const contract = c.router({
  auth: {
    getMe: {
      method: "GET",
      path: "/auth/me",
      responses: {
        200: UserSchema,
        401: z.object({ message: z.string() }),
      },
      summary: "Get the current authenticated user profile",
    },
    linkManual: {
      method: "POST",
      path: "/auth/link/manual",
      body: z.object({
        provider: z.enum(["linear"]),
        apiKey: z.string().min(1, "API key is required"),
      }),
      responses: {
        201: z.object({
          success: z.boolean(),
          message: z.string(),
        }),
        400: z.object({ message: z.string() }),
        401: z.object({ message: z.string() }),
      },
      summary: "Manually link an account using an API key",
    },
  },
  integrations: {
    getLinearTeams: {
      method: "GET",
      path: "/integrations/linear/teams",
      responses: {
        200: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            key: z.string(),
            organizationName: z.string().optional(),
          }),
        ),
        401: z.object({ message: z.string() }),
      },
      summary: "Get all Linear teams for the linked account",
    },
    getLinearIssues: {
      method: "GET",
      path: "/integrations/linear/issues",
      responses: {
        200: z.array(
          z.object({
            id: z.string(),
            identifier: z.string(),
            title: z.string(),
            status: z.string(),
            priority: z.number(),
            createdAt: z.string(),
          }),
        ),
        401: z.object({ message: z.string() }),
      },
      summary: "Get all Linear issues assigned to the viewer",
    },
  },
});
