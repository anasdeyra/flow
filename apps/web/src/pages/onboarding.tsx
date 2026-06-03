import { useState, useEffect } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { env } from "@flow/env";
import {
  Check,
  ChevronRight,
  Rocket,
  Link2,
  ShieldCheck,
  Sparkles,
  Users,
  Terminal,
  BarChart,
  Server,
  AlertCircle,
} from "lucide-react";
import { SiLinear, SiDiscord, SiGitlab } from "react-icons/si";
import { cn } from "@/lib/utils";

type Step = "welcome" | "role" | "linear" | "others" | "ai" | "finish";

export function OnboardingPage() {
  const [step, setStep] = useState<Step>("welcome");
  const [role, setRole] = useState<string>("dev");
  const [linearApiKey, setLinearApiKey] = useState("");
  const navigate = useNavigate();
  const router = useRouter();

  const { user, refresh, token } = useAuth();
  const { mutate: linkManual, isPending: isLinking } =
    api.auth.linkManual.useMutation();
  const { mutate: completeOnboarding, isPending: isCompleting } =
    api.auth.completeOnboarding.useMutation();

  // AI Configuration State
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiProvider, setAiProvider] = useState<"gemini" | "lmstudio">("gemini");
  const [aiApiKey, setAiApiKey] = useState("");
  const [aiLmUrl, setAiLmUrl] = useState("http://localhost:1234/v1");
  const [aiError, setAiError] = useState<string | null>(null);

  const { mutate: saveAiConfig, isPending: isSavingAi } =
    api.integrations.ai.saveConfig.useMutation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("linked")) {
      refresh();
      // Clear the params so it doesn't keep refreshing on every mount
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [refresh]);

  const isLinearLinked = user?.accounts?.includes("linear");
  const isDiscordLinked = user?.accounts?.includes("discord");
  const isGitlabLinked = user?.accounts?.includes("gitlab");

  const handleLinkLinear = () => {
    if (!linearApiKey) return;
    linkManual(
      { body: { provider: "linear", apiKey: linearApiKey } },
      {
        onSuccess: () => {
          refresh();
          setStep("others");
        },
      },
    );
  };

  const handleAiNext = () => {
    setAiError(null);
    if (aiEnabled) {
      saveAiConfig(
        {
          body: {
            enabled: true,
            provider: aiProvider,
            apiKey: aiApiKey || undefined,
            lmStudioUrl: aiProvider === "lmstudio" ? aiLmUrl : undefined,
          },
        },
        {
          onSuccess: () => setStep("finish"),
          onError: (err: any) =>
            setAiError(err.message || "Invalid AI configuration"),
        },
      );
    } else {
      setStep("finish");
    }
  };

  const handleFinish = () => {
    completeOnboarding(
      { body: { role } },
      {
        onSuccess: async () => {
          await refresh();
          // Invalidate router so beforeLoad re-runs with fresh auth context
          await router.invalidate();
          navigate({ to: "/app/dashboard" });
        },
      },
    );
  };

  const steps: { key: Step; label: string }[] = [
    { key: "welcome", label: "Welcome" },
    { key: "role", label: "Your Role" },
    { key: "linear", label: "Connect Linear" },
    { key: "others", label: "Integrations" },
    { key: "ai", label: "AI Setup" },
    { key: "finish", label: "Ready" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <div className="max-w-2xl w-full space-y-8">
        {/* Progress Bar */}
        <div className="flex justify-between items-center px-2">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center">
              <div
                className={cn(
                  "size-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500",
                  step === s.key
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20 scale-110"
                    : steps.findIndex((x) => x.key === step) > i
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {steps.findIndex((x) => x.key === step) > i ? (
                  <Check className="size-4" />
                ) : (
                  i + 1
                )}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-12 sm:w-24 mx-2 transition-all duration-500",
                    steps.findIndex((x) => x.key === step) > i
                      ? "bg-primary"
                      : "bg-muted",
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden min-h-[450px]">
          {/* Welcome Step */}
          {step === "welcome" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-8 duration-700">
              <CardHeader className="text-center pt-10">
                <div className="mx-auto size-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Rocket className="size-8 text-primary animate-bounce" />
                </div>
                <CardTitle className="text-3xl font-bold tracking-tight">
                  Welcome to flow
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  The unified command center for high-performance engineering
                  teams.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 px-10 text-center">
                <p className="text-muted-foreground leading-relaxed">
                  We'll help you set up your integrations so you can automate
                  your workflows, summarize your sprints with AI, and keep your
                  team in sync.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4">
                  <div className="p-4 rounded-xl bg-muted/50 border border-foreground/5 text-center">
                    <Sparkles className="size-5 text-primary mx-auto mb-2" />
                    <span className="text-xs font-medium">AI Insights</span>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 border border-foreground/5 text-center">
                    <Link2 className="size-5 text-primary mx-auto mb-2" />
                    <span className="text-xs font-medium">Unified Hub</span>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 border border-foreground/5 text-center">
                    <ShieldCheck className="size-5 text-primary mx-auto mb-2" />
                    <span className="text-xs font-medium">Automation</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pb-10 flex justify-center">
                <Button
                  size="lg"
                  className="px-10 h-12 text-base group"
                  onClick={() => setStep("role")}
                >
                  Start Setup
                  <ChevronRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Role Step */}
          {step === "role" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-500">
              <CardHeader className="text-center pt-10">
                <div className="mx-auto size-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Users className="size-8 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold">
                  What is your role?
                </CardTitle>
                <CardDescription>
                  This helps us tailor your experience.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 px-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => setRole("dev")}
                    className={cn(
                      "flex flex-col items-center gap-4 p-6 rounded-2xl border-2 transition-all text-left",
                      role === "dev"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:border-primary/50",
                    )}
                  >
                    <Terminal className="h-10 w-10 text-primary" />
                    <div className="text-center">
                      <div className="font-semibold text-lg">Developer</div>
                      <div className="text-sm text-muted-foreground mt-1 leading-tight">
                        I build and ship code.
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setRole("manager")}
                    className={cn(
                      "flex flex-col items-center gap-4 p-6 rounded-2xl border-2 transition-all text-left",
                      role === "manager"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border hover:border-primary/50",
                    )}
                  >
                    <BarChart className="h-10 w-10 text-primary" />
                    <div className="text-center">
                      <div className="font-semibold text-lg">Manager</div>
                      <div className="text-sm text-muted-foreground mt-1 leading-tight">
                        I coordinate and lead.
                      </div>
                    </div>
                  </button>
                </div>
              </CardContent>
              <CardFooter className="pb-10 flex justify-center gap-4">
                <Button variant="ghost" onClick={() => setStep("welcome")}>
                  Back
                </Button>
                <Button
                  size="lg"
                  className="px-10 h-12 text-base"
                  onClick={() => setStep("linear")}
                >
                  Continue
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Linear Step */}
          {step === "linear" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-500">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <SiLinear className="size-6 text-primary" />
                  <CardTitle>Connect Linear</CardTitle>
                </div>
                <CardDescription>
                  Flow uses Linear to track your team's work and provide
                  AI-powered summaries.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {isLinearLinked ? (
                  <div className="p-8 rounded-2xl bg-primary/5 border border-primary/20 flex flex-col items-center text-center">
                    <div className="size-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mb-4">
                      <Check className="size-6" />
                    </div>
                    <h3 className="font-semibold text-lg">Linear Connected</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Your workspace is now synced.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="apiKey">Linear Personal API Key</Label>
                      <Input
                        id="apiKey"
                        placeholder="lin_api_..."
                        value={linearApiKey}
                        onChange={(e) => setLinearApiKey(e.target.value)}
                        className="h-12"
                      />
                      <p className="text-[10px] text-muted-foreground">
                        You can find this in Linear Settings &gt; API &gt;
                        Personal API Keys
                      </p>
                    </div>
                    <div className="relative py-4">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-foreground/5" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                          Or
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full h-12 gap-3"
                      onClick={() =>
                        (window.location.href = `${env.VITE_API_BASE_URL}/api/auth/linear?token=${token}`)
                      }
                    >
                      <SiLinear className="size-4" />
                      Connect via OAuth
                    </Button>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep("welcome")}>
                  Back
                </Button>
                {isLinearLinked ? (
                  <Button onClick={() => setStep("others")}>Continue</Button>
                ) : (
                  <Button
                    onClick={handleLinkLinear}
                    disabled={!linearApiKey || isLinking}
                  >
                    {isLinking ? "Connecting..." : "Connect Linear"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          )}

          {/* Others Step */}
          {step === "others" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-500">
              <CardHeader>
                <CardTitle>Other Integrations</CardTitle>
                <CardDescription>
                  Connect your other tools to get the most out of flow. You can
                  skip this and add them later.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-foreground/5 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <SiDiscord className="size-6 text-[#5865F2]" />
                    <div>
                      <p className="text-sm font-medium">Discord</p>
                      <p className="text-xs text-muted-foreground">
                        Sync team status and notifications
                      </p>
                    </div>
                  </div>
                  {isDiscordLinked ? (
                    <div className="flex items-center gap-1 text-primary text-xs font-bold">
                      <Check className="size-4" /> Connected
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        (window.location.href = `${env.VITE_API_BASE_URL}/api/auth/discord?token=${token}`)
                      }
                    >
                      Connect
                    </Button>
                  )}
                </div>

                <div className="flex flex-col gap-3 p-4 rounded-xl border border-foreground/5 bg-muted/20">
                  <div className="flex items-center gap-3">
                    <SiGitlab className="size-6 text-[#FC6D26]" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">GitLab</p>
                      <p className="text-xs text-muted-foreground">
                        Track MRs and build pipelines
                      </p>
                    </div>
                    {isGitlabLinked ? (
                      <div className="flex items-center gap-1 text-primary text-xs font-bold shrink-0">
                        <Check className="size-4" /> Connected
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          (window.location.href = `${env.VITE_API_BASE_URL}/api/auth/gitlab?token=${token}`)
                        }
                        className="shrink-0"
                      >
                        Connect via OAuth
                      </Button>
                    )}
                  </div>
                  {!isGitlabLinked && (
                    <div className="flex items-center gap-2 mt-2 pt-3 border-t border-foreground/5">
                      <Input
                        placeholder="Or enter Personal Access Token (glpat-...)"
                        className="h-8 text-xs bg-background"
                        onChange={(_e) => {
                          // temporary state via a simple prompt or we can just use a local state. Let's use a local variable on the component.
                          // To avoid adding a new state variable, we can just use prompt or define a state at the top. Let's define gitlabApiKey.
                        }}
                        id="gitlab-pat-input"
                      />
                      <Button
                        size="sm"
                        className="h-8 text-xs shrink-0"
                        disabled={isLinking}
                        onClick={() => {
                          const input = document.getElementById(
                            "gitlab-pat-input",
                          ) as HTMLInputElement;
                          if (input && input.value) {
                            linkManual(
                              {
                                body: {
                                  provider: "gitlab",
                                  apiKey: input.value,
                                },
                              },
                              { onSuccess: () => refresh() },
                            );
                          }
                        }}
                      >
                        {isLinking ? "Connecting..." : "Add Token"}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep("linear")}>
                  Back
                </Button>
                <Button onClick={() => setStep("ai")}>Next</Button>
              </CardFooter>
            </Card>
          )}

          {/* AI Step */}
          {step === "ai" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-500">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Sparkles className="size-6 text-primary" />
                  <CardTitle>AI Intelligence</CardTitle>
                </div>
                <CardDescription>
                  Power your workflow with AI summaries and insights.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-semibold">
                      Enable AI Features
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Use Gemini or local models.
                    </p>
                  </div>
                  <button
                    onClick={() => setAiEnabled(!aiEnabled)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                      aiEnabled ? "bg-primary" : "bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        aiEnabled ? "translate-x-5" : "translate-x-0",
                      )}
                    />
                  </button>
                </div>

                {aiEnabled && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setAiProvider("gemini")}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                          aiProvider === "gemini"
                            ? "border-primary bg-primary/5"
                            : "border-border",
                        )}
                      >
                        <Sparkles className="size-5 text-primary" />
                        <span className="text-xs font-medium">Gemini</span>
                      </button>
                      <button
                        onClick={() => setAiProvider("lmstudio")}
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                          aiProvider === "lmstudio"
                            ? "border-primary bg-primary/5"
                            : "border-border",
                        )}
                      >
                        <Server className="size-5 text-primary" />
                        <span className="text-xs font-medium">LM Studio</span>
                      </button>
                    </div>

                    {aiProvider === "gemini" ? (
                      <div className="space-y-2">
                        <Label htmlFor="onb-apiKey" className="text-xs">
                          API Key
                        </Label>
                        <Input
                          id="onb-apiKey"
                          type="password"
                          placeholder="Paste your key"
                          value={aiApiKey}
                          onChange={(e) => setAiApiKey(e.target.value)}
                          className="h-10"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="onb-url" className="text-xs">
                          Server URL
                        </Label>
                        <Input
                          id="onb-url"
                          placeholder="http://localhost:1234/v1"
                          value={aiLmUrl}
                          onChange={(e) => setAiLmUrl(e.target.value)}
                          className="h-10"
                        />
                      </div>
                    )}
                  </div>
                )}

                {aiError && (
                  <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-2 text-xs text-destructive animate-in shake duration-300">
                    <AlertCircle className="size-4" />
                    {aiError}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="ghost" onClick={() => setStep("others")}>
                  Back
                </Button>
                <Button onClick={handleAiNext} disabled={isSavingAi}>
                  {isSavingAi ? "Validating..." : "Continue"}
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Finish Step */}
          {step === "finish" && (
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-500">
              <CardHeader className="text-center pt-10">
                <div className="mx-auto size-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                  <Check className="size-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold">
                  You're all set!
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Everything is ready. Welcome to the future of engineering.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center px-10">
                <p className="text-muted-foreground">
                  Your dashboard is being prepared with your real-time data. You
                  can always manage your integrations in the settings.
                </p>
              </CardContent>
              <CardFooter className="pb-10 flex justify-center">
                <Button
                  size="lg"
                  className="px-12 h-12 text-base shadow-xl shadow-primary/20"
                  onClick={handleFinish}
                  disabled={isCompleting}
                >
                  {isCompleting ? "Finalizing..." : "Enter Dashboard"}
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
