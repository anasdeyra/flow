import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Loader2 } from "lucide-react";

import { z } from "zod";

const authCallbackSearchSchema = z.object({
  token: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search) => authCallbackSearchSchema.parse(search),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const search = Route.useSearch();

  useEffect(() => {
    if (search.token) {
      login(search.token);
      navigate({ to: "/dashboard" });
    } else {
      navigate({ to: "/" });
    }
  }, [search.token, login, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">
          Finalizing your flow...
        </h1>
        <p className="text-muted-foreground">
          Synchronizing with the engineering core.
        </p>
      </div>
    </div>
  );
}
