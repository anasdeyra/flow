import { createFileRoute } from "@tanstack/react-router";
import { AuthCallback } from "@/components/auth/AuthCallback";
import { z } from "zod";

const authCallbackSearchSchema = z.object({
  token: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search) => authCallbackSearchSchema.parse(search),
  component: AuthCallback,
});
