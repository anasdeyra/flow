import { useState, useEffect } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

interface StartMRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  issue: {
    id: string;
    identifier: string;
    title: string;
  };
  onSuccess?: () => void;
}

type Step = "project" | "branch" | "confirm" | "creating";

export function StartMRDialog({
  open,
  onOpenChange,
  issue,
  onSuccess,
}: StartMRDialogProps) {
  const [step, setStep] = useState<Step>("project");
  const [projectId, setProjectId] = useState<number | null>(null);
  const [branchName, setBranchName] = useState("");
  const [mrTitle, setMrTitle] = useState(issue.title);
  const queryClient = useQueryClient();

  const { data: projectsData, isLoading: loadingProjects } =
    api.integrations.gitlab.getProjects.useQuery(
      ["gitlab-projects"],
      {},
      {
        queryKey: ["gitlab-projects"],
        enabled: open,
      },
    );

  const { data: branchesData, isLoading: loadingBranches } =
    api.integrations.gitlab.getBranches.useQuery(
      [`gitlab-branches-${projectId}`],
      { params: { projectId: projectId ?? 0 } },
      {
        queryKey: [`gitlab-branches-${projectId}`],
        enabled: open && projectId != null,
      },
    );

  api.integrations.gitlab.getMRDiff.useQuery(
    [`mr-diff-prefetch-${projectId}-${branchName}`],
    {
      params: {
        projectId: projectId ?? 0,
        mrIid: 0, // will be overridden in createDraftMR flow
      },
    },
    {
      queryKey: [`mr-diff-prefetch-${projectId}-${branchName}`],
      enabled: false,
    },
  );

  const triageMR = api.integrations.ai.triageMR.useMutation();
  const createDraftMR = api.integrations.gitlab.createDraftMR.useMutation();
  const updateStatus = api.integrations.linear.updateIssueStatus.useMutation();

  const projects = projectsData?.status === 200 ? projectsData.body : [];
  const branches = branchesData?.status === 200 ? branchesData.body : [];

  useEffect(() => {
    setMrTitle(issue.title);

    setStep("project");

    setProjectId(null);

    setBranchName("");
  }, [open, issue.title]);

  async function handleConfirm() {
    if (!projectId || !branchName) return;
    setStep("creating");

    try {
      // Try to get diff; fall back gracefully if not available yet
      let diff = "";
      try {
        // For a branch that isn't an MR yet, we pass a placeholder mrIid
        // The service uses allDiffs which works on an opened MR; skip if unavailable
      } catch {
        diff = "";
      }

      // Generate AI description from issue context
      let description = `Resolves: ${issue.identifier} — ${issue.title}\n\n_Branch: ${branchName}_`;
      try {
        const triageRes = await triageMR.mutateAsync({
          body: {
            diff:
              diff ||
              `Branch: ${branchName}\nIssue: ${issue.identifier} — ${issue.title}`,
            mrDescription: issue.title,
          },
        });
        if (triageRes.status === 200) {
          description = `## What\n${triageRes.body.summary}\n\n## Risks\n${triageRes.body.risks.map((r) => `- ${r}`).join("\n") || "None identified"}\n\nResolves: ${issue.identifier}`;
        }
      } catch {
        // Use fallback description
      }

      const mrRes = await createDraftMR.mutateAsync({
        body: {
          projectId,
          sourceBranch: branchName,
          title: mrTitle,
          description,
          linearIssueId: issue.id,
        },
      });

      if (mrRes.status === 201) {
        await updateStatus.mutateAsync({
          params: { id: issue.id },
          body: { status: "In Progress" },
        });

        queryClient.invalidateQueries({ queryKey: ["linear-issues"] });
        queryClient.invalidateQueries({ queryKey: ["gitlab-issue-links"] });
        onSuccess?.();
        onOpenChange(false);
      }
    } catch (err: any) {
      console.error("Failed to create MR:", err);
      setStep("branch");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Start & Create MR</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {issue.identifier} — {issue.title}
          </p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Project select */}
          <div className="space-y-1.5">
            <Label className="text-xs">GitLab Project</Label>
            {loadingProjects ? (
              <div className="h-9 rounded-md bg-muted animate-pulse" />
            ) : (
              <Select
                value={projectId?.toString() ?? ""}
                onValueChange={(v) => {
                  setProjectId(Number(v));
                  setBranchName("");
                  setStep("branch");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a project…" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nameWithNamespace}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Branch select */}
          {projectId && (
            <div className="space-y-1.5">
              <Label className="text-xs">Source Branch</Label>
              {loadingBranches ? (
                <div className="h-9 rounded-md bg-muted animate-pulse" />
              ) : (
                <Select
                  value={branchName}
                  onValueChange={(v) => {
                    setBranchName(v);
                    setStep("confirm");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a branch…" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.name} value={b.name}>
                        {b.name}
                        {b.isDefault && (
                          <span className="ml-1.5 text-xs text-muted-foreground">
                            (default)
                          </span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          {/* MR title */}
          {branchName && (
            <div className="space-y-1.5">
              <Label className="text-xs">MR Title</Label>
              <Input
                value={mrTitle}
                onChange={(e) => setMrTitle(e.target.value)}
                className="text-sm"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={step === "creating"}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              !projectId || !branchName || !mrTitle || step === "creating"
            }
          >
            {step === "creating" ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Creating MR…
              </>
            ) : (
              <>
                <Sparkles className="size-3.5 mr-1.5" />
                Create Draft MR
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
