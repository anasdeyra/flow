import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Loader2 } from "lucide-react";

export function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const search = useSearch({ from: "/auth/callback" });

  useEffect(() => {
    if (search.token) {
      login(search.token);
      navigate({ to: "/app/dashboard" });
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
