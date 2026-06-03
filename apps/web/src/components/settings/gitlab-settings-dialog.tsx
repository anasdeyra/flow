import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { Loader2, Search, ChevronDown, ChevronRight } from "lucide-react";

interface GitlabSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GitlabSettingsDialog({
  open,
  onOpenChange,
}: GitlabSettingsDialogProps) {
  const {
    data: projectsData,
    isLoading: loadingProjects,
    error: projectsError,
  } = api.integrations.gitlab.getProjects.useQuery(
    ["gitlab-projects"],
    {},
    { queryKey: ["gitlab-projects"], enabled: open },
  );

  const {
    data: settingsData,
    isLoading: loadingSettings,
    error: settingsError,
  } = api.integrations.gitlab.getSettings.useQuery(
    ["gitlab-settings"],
    {},
    { queryKey: ["gitlab-settings"], enabled: open },
  );

  const updateSettings = api.integrations.gitlab.updateSettings.useMutation();

  const [selectedProjectIds, setSelectedProjectIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({});

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  useEffect(() => {
    if (settingsData?.status === 200 && open) {
      setSelectedProjectIds(settingsData.body.selectedProjectIds || []);
    }
  }, [settingsData, open]);

  // Reset search when dialog opens/closes
  useEffect(() => {
    if (!open) setSearchQuery("");
  }, [open]);

  const projects = projectsData?.status === 200 ? projectsData.body : [];

  const sortedProjects = [...projects].sort((a, b) => {
    const dateA = a.lastActivityAt ? new Date(a.lastActivityAt).getTime() : 0;
    const dateB = b.lastActivityAt ? new Date(b.lastActivityAt).getTime() : 0;
    return dateB - dateA;
  });

  const filteredProjects = sortedProjects.filter((project) =>
    project.nameWithNamespace.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const groupedProjects = filteredProjects.reduce(
    (acc, project) => {
      const parts = project.nameWithNamespace.split(" / ");
      const groupName =
        parts.length > 1 ? parts.slice(0, -1).join(" / ") : "Other";

      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(project);
      return acc;
    },
    {} as Record<string, typeof projects>,
  );

  const sortedGroups = Object.entries(groupedProjects).sort(
    ([_nameA, projectsA], [_nameB, projectsB]) => {
      const maxA = Math.max(
        ...projectsA.map((p) =>
          p.lastActivityAt ? new Date(p.lastActivityAt).getTime() : 0,
        ),
      );
      const maxB = Math.max(
        ...projectsB.map((p) =>
          p.lastActivityAt ? new Date(p.lastActivityAt).getTime() : 0,
        ),
      );
      return maxB - maxA;
    },
  );

  const handleToggleProject = (projectId: number) => {
    setSelectedProjectIds((prev) => {
      if (prev.includes(projectId)) {
        return prev.filter((id) => id !== projectId);
      } else {
        return [...prev, projectId];
      }
    });
  };

  const handleToggleGroupSelection = (projectIds: number[]) => {
    const allSelected = projectIds.every((id) =>
      selectedProjectIds.includes(id),
    );

    setSelectedProjectIds((prev) => {
      if (allSelected) {
        return prev.filter((id) => !projectIds.includes(id));
      } else {
        const newIds = projectIds.filter((id) => !prev.includes(id));
        return [...prev, ...newIds];
      }
    });
  };

  const handleSave = async () => {
    await updateSettings.mutateAsync({
      body: { selectedProjectIds },
    });
    onOpenChange(false);
  };

  const isLoading = loadingProjects || loadingSettings;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>GitLab Repository Selection</DialogTitle>
          <DialogDescription>
            Select the GitLab projects you want to include in your workspace.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : projectsError?.status === 401 || settingsError?.status === 401 ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-2 text-center px-4">
            <p className="text-sm font-medium text-destructive">
              Authentication Failed
            </p>
            <p className="text-xs text-muted-foreground">
              Your GitLab Personal Access Token is invalid or missing
              permissions. Please re-enter a valid token.
            </p>
          </div>
        ) : (
          <div className="flex flex-col space-y-4 pt-1">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
              <Input
                placeholder="Search repositories..."
                className="pl-9 h-9 bg-muted/40 border-transparent focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-border focus-visible:bg-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="space-y-1 max-h-[350px] overflow-y-auto pr-3 -mr-1 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
              {filteredProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground/50">
                  <Search className="size-8 mb-3 opacity-20" />
                  <p className="text-sm font-medium">
                    {projects.length === 0
                      ? "No projects found."
                      : "No matching projects."}
                  </p>
                </div>
              ) : (
                sortedGroups.map(([groupName, groupProjects]) => {
                  const isCollapsed = collapsedGroups[groupName];
                  const projectIds = groupProjects.map((p) => p.id);
                  const allSelected = projectIds.every((id) =>
                    selectedProjectIds.includes(id),
                  );
                  const someSelected =
                    projectIds.some((id) => selectedProjectIds.includes(id)) &&
                    !allSelected;

                  return (
                    <div key={groupName} className="flex flex-col mb-1.5">
                      <div className="flex items-center group/header">
                        <div
                          className="flex items-center space-x-2 py-1.5 px-2 hover:bg-muted/50 rounded-md cursor-pointer text-sm font-semibold text-muted-foreground group select-none transition-colors flex-1 min-w-0"
                          onClick={() => toggleGroup(groupName)}
                        >
                          {isCollapsed ? (
                            <ChevronRight className="size-4 shrink-0" />
                          ) : (
                            <ChevronDown className="size-4 shrink-0" />
                          )}
                          <span className="flex-1 truncate">{groupName}</span>
                          <span className="text-xs font-normal opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 px-1.5 py-0.5 rounded-md">
                            {groupProjects.length}
                          </span>
                        </div>
                        <div className="px-2">
                          <Checkbox
                            checked={
                              allSelected
                                ? true
                                : someSelected
                                  ? "indeterminate"
                                  : false
                            }
                            onCheckedChange={() =>
                              handleToggleGroupSelection(projectIds)
                            }
                            className="transition-transform active:scale-90"
                          />
                        </div>
                      </div>

                      {!isCollapsed && (
                        <div className="pl-4 space-y-0.5 mt-1 border-l-2 border-muted/30 ml-[11px]">
                          {groupProjects.map((project) => {
                            const isSelected = selectedProjectIds.includes(
                              project.id,
                            );
                            return (
                              <label
                                key={project.id}
                                className={cn(
                                  "flex items-center space-x-3 p-2 rounded-md transition-colors cursor-pointer select-none",
                                  isSelected
                                    ? "bg-accent text-accent-foreground"
                                    : "hover:bg-muted/60",
                                )}
                              >
                                <Checkbox
                                  id={`project-${project.id}`}
                                  checked={isSelected}
                                  onCheckedChange={() =>
                                    handleToggleProject(project.id)
                                  }
                                />
                                <div className="flex flex-col min-w-0 flex-1">
                                  <span className="text-sm font-medium truncate leading-snug">
                                    {project.name}
                                  </span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              updateSettings.isPending ||
              !projectsData?.status ||
              !settingsData?.status
            }
          >
            {updateSettings.isPending && (
              <Loader2 className="size-4 mr-2 animate-spin" />
            )}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
