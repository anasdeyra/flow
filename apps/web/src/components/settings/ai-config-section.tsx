import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { SettingsSection } from "./settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Server, Check, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function AiConfigSection() {
  const { data: config, refetch } = api.integrations.ai.getConfig.useQuery([
    "ai-config",
  ]);
  const { mutate: saveConfig, isPending: isSaving } =
    api.integrations.ai.saveConfig.useMutation();
  const { mutate: testConnection, isPending: isTesting } =
    api.integrations.ai.testConnection.useMutation();

  const [enabled, setEnabled] = useState(false);
  const [provider, setProvider] = useState<"gemini" | "lmstudio">("gemini");
  const [apiKey, setApiKey] = useState("");
  const [lmStudioUrl, setLmStudioUrl] = useState("http://localhost:1234/v1");
  const [model, setModel] = useState("");
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    error?: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (config?.body) {
      setEnabled(config.body.enabled);
      setProvider(config.body.provider);
      setLmStudioUrl(config.body.lmStudioUrl || "http://localhost:1234/v1");
      setModel(config.body.model || "");
    }
  }, [config]);

  const handleSave = () => {
    setSaveError(null);
    saveConfig(
      {
        body: {
          enabled,
          provider,
          apiKey: apiKey || undefined,
          lmStudioUrl: provider === "lmstudio" ? lmStudioUrl : undefined,
          model: model || undefined,
        },
      },
      {
        onSuccess: () => {
          setApiKey("");
          refetch();
        },
        onError: (err: any) => {
          setSaveError(err.message || "Failed to save configuration");
        },
      },
    );
  };

  const handleTest = () => {
    testConnection(
      {},
      {
        onSuccess: (res) => {
          if (res.status === 200) {
            setTestResult({ ok: res.body.ok, error: res.body.error });
          }
        },
      },
    );
  };

  return (
    <SettingsSection
      title="AI Intelligence"
      description="Configure your own AI provider to power Flow's intelligence features."
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
          <div className="space-y-0.5">
            <Label className="text-sm font-semibold">Enable AI Features</Label>
            <p className="text-xs text-muted-foreground">
              Turn on AI-powered assistance across the platform.
            </p>
          </div>
          <button
            onClick={() => setEnabled(!enabled)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              enabled ? "bg-primary" : "bg-muted",
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                enabled ? "translate-x-5" : "translate-x-0",
              )}
            />
          </button>
        </div>

        {saveError && (
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-xs text-destructive animate-in fade-in zoom-in duration-300">
            <AlertCircle className="size-4" />
            {saveError}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setProvider("gemini")}
            className={cn(
              "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left",
              provider === "gemini"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border hover:border-primary/50",
            )}
          >
            <Sparkles className="h-6 w-6 text-primary" />
            <div className="text-center">
              <div className="font-semibold text-sm">Google Gemini</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Cloud-based powerful AI
              </div>
            </div>
          </button>
          <button
            onClick={() => setProvider("lmstudio")}
            className={cn(
              "flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left",
              provider === "lmstudio"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border hover:border-primary/50",
            )}
          >
            <Server className="h-6 w-6 text-primary" />
            <div className="text-center">
              <div className="font-semibold text-sm">LM Studio</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Local private AI
              </div>
            </div>
          </button>
        </div>

        {provider === "gemini" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-xs">
                Gemini API Key
              </Label>
              <div className="flex gap-2">
                <Input
                  id="apiKey"
                  type="password"
                  placeholder={config?.body?.maskedKey || "Enter your API key"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <p className="text-[10px] text-muted-foreground">
                Your key is encrypted at rest using AES-256-GCM.
              </p>
            </div>
          </div>
        )}

        {provider === "lmstudio" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-2">
              <Label htmlFor="url" className="text-xs">
                Server URL
              </Label>
              <Input
                id="url"
                placeholder="http://localhost:1234/v1"
                value={lmStudioUrl}
                onChange={(e) => setLmStudioUrl(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="model" className="text-xs">
            Model Override (Optional)
          </Label>
          <Input
            id="model"
            placeholder={provider === "gemini" ? "gemini-2.5-flash" : "default"}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="h-9 text-xs"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              className="h-9 px-4 rounded-xl"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Configuration"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-4 rounded-xl gap-2"
              onClick={handleTest}
              disabled={isTesting || !config?.body?.isConfigured}
            >
              {isTesting ? <RefreshCw className="size-3 animate-spin" /> : null}
              Test Connection
            </Button>
          </div>

          {testResult && (
            <div
              className={cn(
                "flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full",
                testResult.ok
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-destructive/10 text-destructive",
              )}
            >
              {testResult.ok ? (
                <Check className="size-3" />
              ) : (
                <AlertCircle className="size-3" />
              )}
              {testResult.ok ? "Connected" : "Failed"}
            </div>
          )}
        </div>
      </div>
    </SettingsSection>
  );
}
