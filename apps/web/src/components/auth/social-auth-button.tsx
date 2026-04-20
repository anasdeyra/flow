import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { env } from "@flow/env";
import {
  SOCIAL_PROVIDERS,
  type SocialProvider,
} from "@/lib/constants/providers";

interface SocialAuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  provider?: SocialProvider;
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

  const providerData = SOCIAL_PROVIDERS[provider];
  const Icon = providerData.Icon;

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
        showIcon && <Icon className="mr-2 h-4 w-4" />
      )}
      {children || `Continue with ${providerData.name}`}

      {/* Premium Shimmer Effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-md">
        <div className="absolute top-0 -left-full w-full h-[500%] bg-linear-to-r from-transparent via-white/10 to-transparent rotate-12 transition-all duration-1500 animate-shimmer" />
      </div>
    </Button>
  );
}
