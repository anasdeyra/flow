import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  onboardingCompleted: z.boolean(),
  role: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  accounts: z.array(z.string()).optional(),
});

export const authContract = c.router({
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
      provider: z.enum(["linear", "gitlab"]),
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
  unlinkAccount: {
    method: "DELETE",
    path: "/auth/link",
    body: z.object({
      provider: z.enum(["linear", "gitlab", "discord"]),
    }),
    responses: {
      200: z.object({ success: z.boolean(), message: z.string() }),
      400: z.object({ message: z.string() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Unlink an integration account",
  },
  completeOnboarding: {
    method: "POST",
    path: "/auth/onboarding/complete",
    body: z.object({
      role: z.string(),
    }),
    responses: {
      200: z.object({ success: z.boolean() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Mark onboarding as completed for the current user",
  },
  updateRole: {
    method: "PATCH",
    path: "/auth/role",
    body: z.object({
      role: z.string(),
    }),
    responses: {
      200: z.object({ success: z.boolean() }),
      401: z.object({ message: z.string() }),
    },
    summary: "Update the user's role",
  },
});
