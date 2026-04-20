import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Github } from "lucide-react";
import { env } from "@flow/env";

interface SocialAuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  provider?: "gitlab" | "github";
  variant?: "default" | "outline" | "ghost";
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
    window.location.href = `${env.VITE_API_BASE_URL}/api/auth/${provider}`;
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
      {children ||
        `Continue with ${provider.charAt(0).toUpperCase() + provider.slice(1)}`}

      {/* Premium Shimmer Effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-md">
        <div className="absolute top-0 -left-full w-full h-[500%] bg-linear-to-r from-transparent via-white/10 to-transparent rotate-12 transition-all duration-1500 animate-shimmer" />
      </div>
    </Button>
  );
}
