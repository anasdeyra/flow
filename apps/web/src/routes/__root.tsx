import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
// import { TanStackRouterDevtools } from "@tanstack/router-devtools";

import { z } from "zod";
import { UserSchema } from "@flow/contract";

interface MyRouterContext {
  auth: {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: z.infer<typeof UserSchema> | null;
  };
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <div className="min-h-screen bg-muted/30">
      {/* Global Visual Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-overlay">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      <div className="mx-auto max-w-[1920px] min-h-screen bg-background shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <Outlet />
      </div>
      {/* {import.meta.env.DEV && <TanStackRouterDevtools />} */}
    </div>
  ),
});
