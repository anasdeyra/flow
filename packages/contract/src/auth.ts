import { initContract } from "@ts-rest/core";
import { z } from "zod";

const c = initContract();

export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email().nullable(),
  name: z.string().nullable(),
  avatarUrl: z.string().nullable(),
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
});
