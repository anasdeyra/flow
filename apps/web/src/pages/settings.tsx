import { useAuth } from "@/contexts/auth-context";
import { SettingsSection } from "@/components/settings/settings-section";
import { SettingsRow } from "@/components/settings/settings-row";
import { IntegrationCard } from "@/components/settings/integration-card";
import { Button } from "@/components/ui/button";
import {
  User,
  Users,
  Mail,
  LogOut,
  Trash2,
  Bell,
  Moon,
  Shield,
  Key,
  RefreshCw,
} from "lucide-react";
import { SiLinear, SiGitlab, SiDiscord } from "react-icons/si";
import { ModeToggle } from "@/components/mode-toggle";
import { AiConfigSection } from "@/components/settings/ai-config-section";
import { cn } from "@/lib/utils";
import { env } from "@flow/env";
import { api } from "@/lib/api";
import { useState } from "react";
import { LinearSettingsDialog } from "@/components/settings/linear-settings-dialog";
import { GitlabSettingsDialog } from "@/components/settings/gitlab-settings-dialog";

export function SettingsPage() {
  const { user, logout, refresh } = useAuth();
  const [linearSettingsOpen, setLinearSettingsOpen] = useState(false);
  const [gitlabSettingsOpen, setGitlabSettingsOpen] = useState(false);
  const { mutate: updateRole } = api.auth.updateRole.useMutation();

  const { mutate: linkManual, isPending: isLinking } =
    api.auth.linkManual.useMutation();
  const { mutate: unlinkAccount } = api.auth.unlinkAccount.useMutation();

  const handleRoleChange = (role: string) => {
    updateRole(
      { body: { role } },
      {
        onSuccess: () => refresh(),
      },
    );
  };

  // Derive connected providers from user.accounts array
  const accounts = user?.accounts ?? [];
  const hasLinear = accounts.includes("linear");
  const hasGitlab = accounts.includes("gitlab");
  const hasDiscord = accounts.includes("discord");

  const handleConnectLinear = () => {
    window.location.href = `${env.VITE_API_BASE_URL}/api/auth/linear`;
  };

  const handleConnectGitlab = () => {
    window.location.href = `${env.VITE_API_BASE_URL}/api/auth/gitlab`;
  };

  const handleManualConnectGitlab = (key: string) => {
    linkManual(
      { body: { provider: "gitlab", apiKey: key } },
      {
        onSuccess: () => refresh(),
      },
    );
  };

  const handleDisconnect = (provider: "linear" | "gitlab" | "discord") => {
    unlinkAccount(
      { body: { provider } },
      {
        onSuccess: () => refresh(),
      },
    );
  };

  const handleConnectDiscord = () => {
    window.location.href = `${env.VITE_API_BASE_URL}/api/auth/discord`;
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-10">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and integrations.
        </p>
      </div>

      {/* ── Profile ── */}
      <SettingsSection
        title="Profile"
        description="Your account identity across the platform."
      >
        <SettingsRow
          icon={<User className="size-4" />}
          label="Display name"
          description={user?.name ?? "—"}
        />
        <SettingsRow
          icon={<Mail className="size-4" />}
          label="Email address"
          description={user?.email ?? "Not set"}
        />
        <SettingsRow
          icon={<Users className="size-4" />}
          label="Your Role"
          description={`Your current role is ${user?.role === "dev" ? "Developer" : "Manager"}. This determines your default navigation.`}
        >
          <div className="flex bg-muted/50 p-1 rounded-lg border border-foreground/5">
            <button
              onClick={() => handleRoleChange("dev")}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                user?.role === "dev"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Developer
            </button>
            <button
              onClick={() => handleRoleChange("manager")}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                user?.role === "manager"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Manager
            </button>
          </div>
        </SettingsRow>
        <SettingsRow
          icon={<RefreshCw className="size-4" />}
          label="Refresh profile"
          description="Sync your profile data from connected accounts."
        >
          <Button
            variant="outline"
            size="sm"
            className="text-xs border-foreground/10"
            onClick={() => void refresh()}
          >
            Refresh
          </Button>
        </SettingsRow>
      </SettingsSection>

      {/* ── Integrations ── */}
      <SettingsSection
        title="Integrations"
        description="Connect your tools to enable AI-powered automation."
      >
        <IntegrationCard
          name="Linear"
          description="Sync issues, cycles, and project updates from your Linear workspace."
          icon={<SiLinear className="size-5" />}
          status={hasLinear ? "connected" : "disconnected"}
          accentColor="oklch(0.65 0.2 260)"
          onConnect={handleConnectLinear}
          onDisconnect={() => handleDisconnect("linear")}
          onConfigure={() => setLinearSettingsOpen(true)}
          docsUrl="https://linear.app/docs/api"
        />
        <IntegrationCard
          name="GitLab"
          description="Track merge requests, pipelines, and repository activity."
          icon={<SiGitlab className="size-5" />}
          status={hasGitlab ? "connected" : "disconnected"}
          accentColor="oklch(0.65 0.2 30)"
          onConnect={handleConnectGitlab}
          onDisconnect={() => handleDisconnect("gitlab")}
          onConfigure={() => setGitlabSettingsOpen(true)}
          allowManualConfig
          manualConfigPlaceholder="Personal Access Token"
          onManualConnect={handleManualConnectGitlab}
          isConnecting={isLinking}
          docsUrl="https://docs.gitlab.com"
        />
        <IntegrationCard
          name="Discord"
          description="Receive team alerts and notifications in your Discord server."
          icon={<SiDiscord className="size-5" />}
          status={hasDiscord ? "connected" : "disconnected"}
          accentColor="oklch(0.6 0.2 280)"
          onConnect={handleConnectDiscord}
          onDisconnect={() => handleDisconnect("discord")}
          docsUrl="https://discord.com/developers"
        />
      </SettingsSection>

      {/* ── AI Intelligence ── */}
      <AiConfigSection />

      {/* ── Appearance ── */}
      <SettingsSection
        title="Appearance"
        description="Customize the look and feel of your workspace."
      >
        <SettingsRow
          icon={<Moon className="size-4" />}
          label="Theme"
          description="Toggle between light and dark mode."
        >
          <ModeToggle />
        </SettingsRow>
      </SettingsSection>

      {/* ── Notifications ── */}
      <SettingsSection
        title="Notifications"
        description="Control how and when you receive alerts."
      >
        <SettingsRow
          icon={<Bell className="size-4" />}
          label="Push notifications"
          description="Coming soon — browser push alerts for critical events."
        >
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-foreground/5 text-muted-foreground">
            Soon
          </span>
        </SettingsRow>
      </SettingsSection>

      {/* ── Security ── */}
      <SettingsSection
        title="Security"
        description="Manage access and authentication settings."
      >
        <SettingsRow
          icon={<Key className="size-4" />}
          label="API tokens"
          description="Manage personal access tokens for API integrations."
        >
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-foreground/5 text-muted-foreground">
            Soon
          </span>
        </SettingsRow>
        <SettingsRow
          icon={<Shield className="size-4" />}
          label="Two-factor authentication"
          description="Add an extra layer of security to your account."
        >
          <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-foreground/5 text-muted-foreground">
            Soon
          </span>
        </SettingsRow>
      </SettingsSection>

      {/* ── Danger zone ── */}
      <SettingsSection title="Danger zone">
        <SettingsRow
          icon={<LogOut className="size-4" />}
          label="Sign out"
          description="Sign out of your account on this device."
          danger
        >
          <Button
            variant="outline"
            size="sm"
            className="text-xs border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
            onClick={logout}
          >
            Sign out
          </Button>
        </SettingsRow>
        <SettingsRow
          icon={<Trash2 className="size-4" />}
          label="Delete account"
          description="Permanently remove your account and all associated data."
          danger
        >
          <Button
            variant="outline"
            size="sm"
            className="text-xs border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
            disabled
          >
            Delete account
          </Button>
        </SettingsRow>
      </SettingsSection>

      <LinearSettingsDialog
        open={linearSettingsOpen}
        onOpenChange={setLinearSettingsOpen}
      />
      <GitlabSettingsDialog
        open={gitlabSettingsOpen}
        onOpenChange={setGitlabSettingsOpen}
      />
    </div>
  );
}
