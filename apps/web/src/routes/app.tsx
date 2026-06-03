import { createFileRoute, redirect } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export const Route = createFileRoute("/app")({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({
        to: "/",
      });
    }

    // Redirect /app (bare) to /app/dashboard first, preserving query params
    if (location.pathname === "/app" || location.pathname === "/app/") {
      throw redirect({
        to: "/app/dashboard",
        search: location.search,
      });
    }

    // Skip onboarding check if auth is still loading (avoids flash redirects)
    if (context.auth.isLoading || !context.auth.user) {
      return;
    }

    const needsOnboarding = context.auth.user.onboardingCompleted === false;
    const isOnOnboardingPage = location.pathname.startsWith("/app/onboarding");

    if (needsOnboarding && !isOnOnboardingPage) {
      throw redirect({
        to: "/app/onboarding",
      });
    }

    // If onboarding is done but user is still on the onboarding page, send to dashboard
    if (!needsOnboarding && isOnOnboardingPage) {
      throw redirect({
        to: "/app/dashboard",
      });
    }
  },
  component: DashboardLayout,
});
