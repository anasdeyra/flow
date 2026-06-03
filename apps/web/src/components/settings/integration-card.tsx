import { useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ConnectionStatus = "connected" | "disconnected" | "loading";

interface IntegrationCardProps {
  name: string;
  description: string;
  icon: React.ReactNode;
  status: ConnectionStatus;
  connectedAs?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onConfigure?: () => void;
  docsUrl?: string;
  accentColor?: string;
  allowManualConfig?: boolean;
  manualConfigPlaceholder?: string;
  onManualConnect?: (key: string) => void;
  isConnecting?: boolean;
}

export function IntegrationCard({
  name,
  description,
  icon,
  status,
  connectedAs,
  onConnect,
  onDisconnect,
  docsUrl,
  accentColor = "oklch(0.7 0.15 250)",
  onConfigure,
  allowManualConfig,
  manualConfigPlaceholder,
  onManualConnect,
  isConnecting,
}: IntegrationCardProps) {
  const isConnected = status === "connected";
  const isLoading = status === "loading";
  const [manualToken, setManualToken] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleManualSubmit = () => {
    if (!manualToken.trim() || !onManualConnect) return;
    onManualConnect(manualToken.trim());
    setIsDialogOpen(false);
    setManualToken("");
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-foreground/5 bg-muted/20 p-6 transition-all duration-300",
        isConnected && "border-emerald-500/20 bg-emerald-500/5",
      )}
    >
      {/* Accent gradient top line */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-60"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className="size-12 rounded-xl flex items-center justify-center shrink-0 text-white text-lg"
            style={{
              background: `linear-gradient(135deg, ${accentColor}33, ${accentColor}11)`,
              border: `1px solid ${accentColor}33`,
            }}
          >
            {icon}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">{name}</h3>
              {docsUrl && (
                <a
                  href={docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
              {description}
            </p>

            {/* Status badge */}
            <div className="flex items-center gap-1.5 mt-3">
              {isLoading ? (
                <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
              ) : isConnected ? (
                <CheckCircle2 className="size-3.5 text-emerald-500" />
              ) : (
                <XCircle className="size-3.5 text-muted-foreground/50" />
              )}
              <span
                className={cn(
                  "text-xs font-medium font-mono",
                  isConnected ? "text-emerald-500" : "text-muted-foreground/60",
                  isLoading && "text-muted-foreground",
                )}
              >
                {isLoading
                  ? "Checking..."
                  : isConnected
                    ? connectedAs
                      ? `Connected as ${connectedAs}`
                      : "Connected"
                    : "Not connected"}
              </span>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex gap-2 shrink-0">
          {isLoading ? null : isConnected ? (
            <>
              {onConfigure && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="text-xs"
                  onClick={onConfigure}
                >
                  Configure
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-foreground/10 hover:border-destructive/50 hover:text-destructive hover:bg-destructive/5 transition-colors"
                onClick={onDisconnect}
              >
                Disconnect
              </Button>
            </>
          ) : (
            <div className="flex gap-2">
              {allowManualConfig && onManualConnect && (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      disabled={isConnecting}
                    >
                      {isConnecting ? "Connecting..." : "Enter Token"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Configure {name}</DialogTitle>
                      <DialogDescription>
                        Enter your {manualConfigPlaceholder ?? "API Key"} to
                        securely connect {name}.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Input
                        type="password"
                        placeholder={manualConfigPlaceholder ?? "API Key"}
                        value={manualToken}
                        onChange={(e) => setManualToken(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleManualSubmit();
                          }
                        }}
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          setManualToken("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleManualSubmit}
                        disabled={!manualToken.trim() || isConnecting}
                      >
                        {isConnecting ? "Connecting..." : "Connect"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
              <Button
                size="sm"
                className="text-xs"
                onClick={onConnect}
                disabled={isConnecting}
              >
                Connect
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
