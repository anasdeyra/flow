import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Github } from "lucide-react";
import { env } from "@flow/env";

interface SocialAuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  provider?: "gitlab" | "github" | "discord" | "linear";
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  showIcon?: boolean;
}

export function SocialAuthButton({
  provider = "gitlab",
  className,
  variant = "default",
  size = "default",
  showIcon = true,
  children,
  ...props
}: SocialAuthButtonProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleAuth = () => {
    setIsLoading(true);
    // Real OAuth flow - redirect to backend
    // For linking (when user is already logged in), we pass the token in the query
    const token = localStorage.getItem("flow_auth_token");
    const authUrl = new URL(
      `${env.VITE_API_BASE_URL}/api/auth/${provider}`,
      window.location.origin,
    );
    if (token) {
      authUrl.searchParams.set("token", token);
    }
    window.location.href = authUrl.toString();
  };

  const icons = {
    github: <Github className="mr-2 h-4 w-4" />,
    gitlab: (
      <svg
        className="mr-2 h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M22.65 14.39L20.84 8.79C20.72 8.44 20.22 8.44 20.1 8.79L18.29 14.39H5.71L3.9 8.79C3.78 8.44 3.28 8.44 3.16 8.79L1.35 14.39C1.1 15.17 1.38 16.03 2.03 16.5L12 23.75L21.97 16.5C22.62 16.03 22.9 15.17 22.65 14.39Z"
          fill="currentColor"
        />
        <path
          d="M12 23.75L21.97 16.5C22.62 16.03 22.9 15.17 22.65 14.39L12 23.75Z"
          fill="#E24329"
        />
        <path
          d="M12 23.75L2.03 16.5C1.38 16.03 1.1 15.17 1.35 14.39L12 23.75Z"
          fill="#FC6D26"
        />
        <path
          d="M12 23.75L22.65 14.39L20.84 8.79C20.72 8.44 20.22 8.44 20.1 8.79L18.29 14.39L12 23.75Z"
          fill="#FCA121"
        />
        <path
          d="M12 23.75L1.35 14.39L3.16 8.79C3.28 8.44 3.78 8.44 3.9 8.79L5.71 14.39L12 23.75Z"
          fill="#FCA121"
        />
      </svg>
    ),
    discord: (
      <svg
        className="mr-2 h-4 w-4"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037 19.736 19.736 0 0 0-4.885 1.515.069.069 0 0 0-.032.027C.533 9.048-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
    linear: (
      <svg
        className="mr-2 h-4 w-4"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12.44 4a8.44 8.44 0 0 0-8.44 8.44c0 1.83.58 3.52 1.57 4.9L1.44 21.47a.75.75 0 0 0 .53 1.28c.19 0 .38-.07.53-.22l4.13-4.13a8.4 8.4 0 0 0 4.9 1.57A8.44 8.44 0 0 0 20.88 12.44 8.44 8.44 0 0 0 12.44 4zm0 15c-1.46 0-2.8-.46-3.9-1.24l-3.3 3.3-1.06-1.06 3.3-3.3A7.05 7.05 0 0 1 5.44 12.44a7 7 0 0 1 7-7 7 7 0 0 1 7 7 7 7 0 0 1-7 7z" />
      </svg>
    ),
  };

  const providerNames = {
    gitlab: "GitLab",
    github: "GitHub",
    discord: "Discord",
    linear: "Linear",
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "relative overflow-hidden transition-all active:scale-[0.98]",
        isLoading && "pointer-events-none opacity-80",
        className,
      )}
      onClick={handleAuth}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        showIcon && icons[provider]
      )}
      {children || `Continue with ${providerNames[provider]}`}

      {/* Premium Shimmer Effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-md">
        <div className="absolute top-0 -left-full w-full h-[500%] bg-linear-to-r from-transparent via-white/10 to-transparent rotate-12 transition-all duration-1500 animate-shimmer" />
      </div>
    </Button>
  );
}
