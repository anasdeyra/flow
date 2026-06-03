import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Loader2, Plus, X, Users2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface LinearSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LinearSettingsDialog({
  open,
  onOpenChange,
}: LinearSettingsDialogProps) {
  const {
    data: statusesData,
    isLoading: loadingStatuses,
    error: statusesError,
  } = api.integrations.linear.getStatuses.useQuery(
    ["linear-statuses"],
    {},
    { queryKey: ["linear-statuses"], enabled: open },
  );

  const {
    data: settingsData,
    isLoading: loadingSettings,
    error: settingsError,
  } = api.integrations.linear.getSettings.useQuery(
    ["linear-settings"],
    {},
    { queryKey: ["linear-settings"], enabled: open },
  );

  const {
    data: teamsData,
    isLoading: loadingTeams,
    error: _teamsError,
  } = api.integrations.linear.getTeams.useQuery(
    ["linear-teams"],
    {},
    { queryKey: ["linear-teams"], enabled: open },
  );

  const updateSettings = api.integrations.linear.updateSettings.useMutation();

  const [mapping, setMapping] = useState<{
    todo: string[];
    inProgress: string[];
    done: string[];
  }>({
    todo: [],
    inProgress: [],
    done: [],
  });

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  useEffect(() => {
    if (settingsData?.status === 200 && open) {
      setMapping(settingsData.body.statusMapping);
      setSelectedTeamId(settingsData.body.teamId || null);
    }
  }, [settingsData, open]);

  const statuses = statusesData?.status === 200 ? statusesData.body : [];
  const teams = teamsData?.status === 200 ? teamsData.body : [];

  const handleToggleStatus = (
    category: keyof typeof mapping,
    statusName: string,
  ) => {
    setMapping((prev) => {
      const current = prev[category];
      if (current.includes(statusName)) {
        return { ...prev, [category]: current.filter((s) => s !== statusName) };
      } else {
        // Remove from other categories first
        const next = { ...prev };
        (Object.keys(next) as (keyof typeof mapping)[]).forEach((cat) => {
          next[cat] = next[cat].filter((s) => s !== statusName);
        });
        next[category] = [...next[category], statusName];
        return next;
      }
    });
  };

  const queryClient = useQueryClient();

  const handleSave = async () => {
    await updateSettings.mutateAsync({
      body: {
        statusMapping: mapping,
        teamId: selectedTeamId,
      },
    });
    // Invalidate statuses because they change based on team
    queryClient.invalidateQueries({ queryKey: ["linear-statuses"] });
    queryClient.invalidateQueries({ queryKey: ["linear-settings"] });
    onOpenChange(false);
  };

  const isLoading = loadingStatuses || loadingSettings || loadingTeams;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Linear Settings</DialogTitle>
          <DialogDescription>
            Configure your Linear integration settings and status mapping.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : statusesError?.status === 401 || settingsError?.status === 401 ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-2 text-center px-4">
            <p className="text-sm font-medium text-destructive">
              Authentication Failed
            </p>
            <p className="text-xs text-muted-foreground">
              Your Linear authentication token is invalid or expired. Please
              re-authenticate.
            </p>
          </div>
        ) : (
          <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto pr-2">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users2 className="size-4 text-primary" />
                <h4 className="text-sm font-semibold">Active Team</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Select the team to track. If none is selected, all accessible
                issues will be shown.
              </p>
              <Select
                value={selectedTeamId || "none"}
                onValueChange={(val) =>
                  setSelectedTeamId(val === "none" ? null : val)
                }
              >
                <SelectTrigger className="w-full h-11 transition-all hover:bg-muted/50 border-foreground/10">
                  <SelectValue placeholder="Select a team">
                    {selectedTeamId ? (
                      <div className="flex items-center gap-2">
                        {teams.find((t) => t.id === selectedTeamId)?.name}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-muted-foreground/30" />
                        All Teams
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  <SelectItem value="none">
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-muted-foreground/30" />
                      All Teams
                    </div>
                  </SelectItem>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      <div className="flex items-center gap-3 w-full">
                        <span className="font-medium truncate max-w-[200px]">
                          {team.name}
                        </span>
                        <span className="ml-auto text-[9px] font-bold uppercase tracking-tight text-muted-foreground/70 bg-foreground/5 px-1.5 py-0.5 rounded-sm border border-foreground/5">
                          {team.key}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator className="opacity-50" />

            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Status Mapping</h4>
              <p className="text-xs text-muted-foreground">
                Map your Linear issue statuses to dashboard categories.
              </p>
            </div>

            {(["todo", "inProgress", "done"] as const).map((category) => (
              <div key={category} className="space-y-3">
                <h4 className="text-sm font-semibold capitalize">
                  {category === "inProgress" ? "In Progress" : category}
                </h4>
                <div className="flex flex-wrap gap-2 min-h-10 p-3 rounded-xl border border-dashed border-foreground/10 bg-muted/5">
                  {mapping[category].length === 0 && (
                    <span className="text-xs text-muted-foreground/50">
                      No statuses mapped
                    </span>
                  )}
                  {mapping[category].map((statusName) => {
                    const status = statuses.find((s) => s.name === statusName);
                    return (
                      <Badge
                        key={statusName}
                        variant="secondary"
                        className="gap-1 pr-1.5"
                        style={{
                          borderLeft: status
                            ? `3px solid ${status.color}`
                            : undefined,
                        }}
                      >
                        {statusName}
                        <button
                          onClick={() =>
                            handleToggleStatus(category, statusName)
                          }
                          className="hover:text-destructive transition-colors"
                        >
                          <X className="size-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {statuses
                    .filter(
                      (s) =>
                        !mapping.todo.includes(s.name) &&
                        !mapping.inProgress.includes(s.name) &&
                        !mapping.done.includes(s.name),
                    )
                    .map((status) => (
                      <button
                        key={status.id}
                        onClick={() =>
                          handleToggleStatus(category, status.name)
                        }
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-foreground/5 hover:bg-primary/10 hover:text-primary transition-all flex items-center gap-1"
                      >
                        <Plus className="size-2.5" />
                        {status.name}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updateSettings.isPending}>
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
