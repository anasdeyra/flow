import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  Copy,
  Check,
  AlertCircle,
  GitPullRequest,
  Clock,
  Loader2,
  Circle,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { QuickCapture } from "./quick-capture";
import { StartMRDialog } from "./start-mr-dialog";
import { useDashboard } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Bucket = "todo" | "inProgress" | "done";

const PRIORITY_CFG: Record<number, { label: string; color: string }> = {
  1: { label: "Urgent", color: "text-red-400/80" },
  2: { label: "High", color: "text-primary" },
  3: { label: "Normal", color: "text-primary" },
  4: { label: "Low", color: "text-primary" },
  0: { label: "None", color: "text-muted-foreground/30" },
};

function PriorityIcon({ priority }: { priority: number }) {
  const cfg = PRIORITY_CFG[priority] ?? PRIORITY_CFG[0];

  if (priority === 1) {
    return (
      <div
        className="flex items-center justify-center shrink-0 w-6 h-4"
        title={"Priority: " + cfg.label}
      >
        <AlertTriangle
          className={cn("size-3.5", cfg.color)}
          strokeWidth={2.5}
        />
      </div>
    );
  }

  if (priority === 0) {
    return (
      <div
        className="flex items-center justify-center gap-[2px] shrink-0 w-6 h-4"
        title={"Priority: " + cfg.label}
      >
        <div className="size-[2.5px] rounded-full bg-muted-foreground/20" />
        <div className="size-[2.5px] rounded-full bg-muted-foreground/20" />
        <div className="size-[2.5px] rounded-full bg-muted-foreground/20" />
      </div>
    );
  }

  const bars = priority === 2 ? 3 : priority === 3 ? 2 : 1;

  return (
    <div
      className="flex items-center justify-center shrink-0 w-6 h-4"
      title={"Priority: " + cfg.label}
    >
      <div className="flex items-end gap-[1.5px] h-2.5">
        <div
          className={cn(
            "w-[2.5px] rounded-[1px] h-[40%]",
            bars >= 1 ? "bg-primary/80" : "bg-muted-foreground/15",
          )}
        />
        <div
          className={cn(
            "w-[2.5px] rounded-[1px] h-[70%]",
            bars >= 2 ? "bg-primary/80" : "bg-muted-foreground/15",
          )}
        />
        <div
          className={cn(
            "w-[2.5px] rounded-[1px] h-full",
            bars >= 3 ? "bg-primary/80" : "bg-muted-foreground/15",
          )}
        />
      </div>
    </div>
  );
}

interface IssueCardProps {
  issue: {
    id: string;
    identifier: string;
    title: string;
    status: string;
    priority: number;
    url?: string;
    branchName?: string;
  };
  isTodo?: boolean;
  isInProgress?: boolean;
  isDragging?: boolean;
  dragActivatorRef?: (node: HTMLElement | null) => void;
  dragListeners?: React.HTMLAttributes<HTMLElement>;
}

function IssueCard({
  issue,
  isTodo,
  isInProgress,
  isDragging,
  dragActivatorRef,
  dragListeners,
}: IssueCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [branchCopied, setBranchCopied] = useState(false);

  async function copyBranchName() {
    if (!issue?.branchName) return;
    await navigator.clipboard.writeText(issue.branchName);
    setBranchCopied(true);
    setTimeout(() => setBranchCopied(false), 1500);
  }

  return (
    <>
      <div
        ref={dragActivatorRef as React.RefCallback<HTMLDivElement>}
        {...(dragListeners as React.HTMLAttributes<HTMLDivElement>)}
        className={cn(
          "flex items-center gap-3 p-2 rounded-xl border border-foreground/5 bg-muted/10 backdrop-blur-md hover:bg-muted/20 hover:border-foreground/10 transition-all duration-300 group cursor-grab active:cursor-grabbing select-none",
          isDragging && "opacity-40",
        )}
        onClick={() => issue.url && window.open(issue.url, "_blank")}
        role="link"
        tabIndex={0}
        onKeyDown={(e) =>
          e.key === "Enter" && issue.url && window.open(issue.url, "_blank")
        }
      >
        <PriorityIcon priority={issue.priority} />

        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <Badge
              variant="outline"
              className="text-[10px] font-mono shrink-0 px-1.5 py-0 bg-foreground/5 border-foreground/10 text-muted-foreground leading-none h-[18px] flex items-center justify-center"
            >
              {issue.identifier}
            </Badge>
            <span className="text-sm font-medium text-foreground/80 truncate leading-snug">
              {issue.title}
            </span>
          </div>
        </div>

        {isTodo && (
          <Button
            size="sm"
            variant="ghost"
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/60 hover:text-foreground/80 hover:bg-foreground/5 h-8"
            onClick={(e) => {
              e.stopPropagation();
              copyBranchName();
            }}
          >
            {branchCopied ? (
              <Check className="size-3.5 mr-1.5 text-emerald-500/70" />
            ) : (
              <Copy className="size-3.5 mr-1.5 opacity-60" />
            )}
            <span className="text-[11px] font-medium">
              {branchCopied ? "Copied!" : "Copy branch"}
            </span>
          </Button>
        )}

        {isInProgress && (
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity border-foreground/10 text-muted-foreground/80 hover:text-foreground hover:bg-foreground/5 h-8"
            onClick={(e) => {
              e.stopPropagation();
              setDialogOpen(true);
            }}
          >
            <GitPullRequest className="size-3.5 mr-1.5 opacity-60" />
            <span className="text-[11px] font-medium">Create MR</span>
          </Button>
        )}
      </div>

      <StartMRDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        issue={issue}
      />
    </>
  );
}

function DraggableCard(
  props: Omit<
    IssueCardProps,
    "isDragging" | "dragActivatorRef" | "dragListeners"
  >,
) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: props.issue.id,
  });

  return (
    <div ref={setNodeRef} {...attributes} className="outline-none">
      <IssueCard
        {...props}
        isDragging={isDragging}
        dragActivatorRef={setNodeRef}
        dragListeners={listeners as React.HTMLAttributes<HTMLElement>}
      />
    </div>
  );
}

function DroppableSection({
  id,
  children,
  emptyText,
  hasItems,
  isDraggingActive,
}: {
  id: Bucket;
  children: React.ReactNode;
  emptyText: string;
  hasItems: boolean;
  isDraggingActive: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={"rounded-xl transition-all duration-200 px-4 py-2"}
    >
      {hasItems ? (
        <div
          className={cn(
            "space-y-1.5 rounded-xl transition-all duration-150 p-1 -m-1",
            isOver && "ring-2 ring-primary/25 bg-primary/3",
            isDraggingActive && "py-2",
          )}
        >
          {children}
        </div>
      ) : isDraggingActive ? (
        <div
          className={cn(
            "py-8 text-center rounded-xl border-2 border-dashed transition-all duration-150",
            isOver
              ? "border-primary/40 bg-primary/5"
              : "border-foreground/10 bg-muted/5",
          )}
        >
          <p
            className={cn(
              "text-xs",
              isOver ? "text-primary/60" : "text-muted-foreground/30",
            )}
          >
            Drop here
          </p>
        </div>
      ) : (
        <div className="py-6 text-center rounded-xl border border-dashed border-foreground/5 bg-muted/5">
          <p className="text-xs text-muted-foreground/50">{emptyText}</p>
        </div>
      )}
    </div>
  );
}

function PendingIssueCard({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-foreground/5 bg-muted/15 opacity-60">
      <div className="size-[14px] rounded-sm bg-muted-foreground/20 animate-pulse shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-12 h-[18px] rounded bg-muted-foreground/20 animate-pulse shrink-0" />
          <span className="text-sm text-muted-foreground/60 truncate">
            {title}
          </span>
        </div>
      </div>
      <Loader2 className="size-4 animate-spin text-muted-foreground/30 shrink-0" />
    </div>
  );
}

export function ActiveIssuesList() {
  const { issues, issuesLoading, linearSettings: settings } = useDashboard();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Map<string, Bucket>
  >(new Map());
  const [pendingIssues, setPendingIssues] = useState<
    { id: string; title: string }[]
  >([]);

  const updateStatus = api.integrations.linear.updateIssueStatus.useMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const myIssues = issues.filter(
    (i) => i.assignee && i.assignee.name === user?.name,
  );

  const todoList = settings?.statusMapping?.todo || [
    "todo",
    "unstarted",
    "backlog",
  ];
  const inProgressList = settings?.statusMapping?.inProgress || [
    "progress",
    "review",
    "started",
  ];
  const doneList = settings?.statusMapping?.done || [
    "done",
    "completed",
    "canceled",
  ];

  const matchStatus = (status: string, list: string[]) => {
    const s = status.toLowerCase();
    if (settings?.statusMapping) {
      return list.some((item) => item.toLowerCase() === s);
    }
    return list.some((item) => s.includes(item.toLowerCase()));
  };

  const categorize = (issue: (typeof myIssues)[0]): Bucket | null => {
    if (optimisticOverrides.has(issue.id))
      return optimisticOverrides.get(issue.id)!;
    if (matchStatus(issue.status, todoList)) return "todo";
    if (matchStatus(issue.status, inProgressList)) return "inProgress";
    if (matchStatus(issue.status, doneList)) return "done";
    return null;
  };

  const sortByPriorityThenDate = (
    a: (typeof myIssues)[0],
    b: (typeof myIssues)[0],
  ) => {
    const pa = a.priority === 0 ? 5 : a.priority;
    const pb = b.priority === 0 ? 5 : b.priority;
    if (pa !== pb) return pa - pb;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  };

  const todoIssues = myIssues
    .filter((i) => categorize(i) === "todo")
    .sort(sortByPriorityThenDate);
  const inProgressIssues = myIssues
    .filter((i) => categorize(i) === "inProgress")
    .sort(sortByPriorityThenDate);
  const doneIssues = myIssues
    .filter((i) => categorize(i) === "done")
    .sort(sortByPriorityThenDate);
  const activeIssue = activeId
    ? (myIssues.find((i) => i.id === activeId) ?? null)
    : null;

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string);
  }

  async function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;

    const issueId = active.id as string;
    const targetBucket = over.id as Bucket;
    const issue = myIssues.find((i) => i.id === issueId);
    if (!issue) return;

    const currentBucket = categorize(issue);
    if (currentBucket === targetBucket) return;

    setOptimisticOverrides((prev) => new Map(prev).set(issueId, targetBucket));

    const targetStatus =
      targetBucket === "todo"
        ? todoList[0]
        : targetBucket === "inProgress"
          ? inProgressList[0]
          : doneList[0];

    try {
      await updateStatus.mutateAsync({
        params: { id: issueId },
        body: { status: targetStatus },
      });
      await queryClient.refetchQueries({ queryKey: ["linear-issues"] });
    } catch {
      // revert handled in finally
    } finally {
      setOptimisticOverrides((prev) => {
        const next = new Map(prev);
        next.delete(issueId);
        return next;
      });
    }
  }

  return (
    <section className="space-y-4 p-4">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">
        Current Focus
      </h2>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <QuickCapture
          onPending={(id, title) =>
            setPendingIssues((prev) => [...prev, { id, title }])
          }
          onSettled={(id) =>
            setPendingIssues((prev) => prev.filter((p) => p.id !== id))
          }
        />

        {issuesLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <Accordion
            type="multiple"
            defaultValue={["in-progress", "todo"]}
            className="w-full space-y-4 border-none"
          >
            {/* In Progress */}
            <AccordionItem
              value="in-progress"
              className="border-none space-y-2"
            >
              <AccordionTrigger className="hover:no-underline py-0">
                <div className="flex items-center gap-2">
                  <Clock className="size-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-muted-foreground">
                    In Progress ({inProgressIssues.length})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <DroppableSection
                  id="inProgress"
                  emptyText="No active issues in progress"
                  hasItems={inProgressIssues.length > 0}
                  isDraggingActive={!!activeId}
                >
                  {inProgressIssues.map((issue) => (
                    <DraggableCard key={issue.id} issue={issue} isInProgress />
                  ))}
                </DroppableSection>
              </AccordionContent>
            </AccordionItem>

            {/* To Do */}
            <AccordionItem value="todo" className="border-none space-y-2">
              <AccordionTrigger className="hover:no-underline py-0">
                <div className="flex items-center gap-2">
                  <Circle className="size-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">
                    To Do ({todoIssues.length + pendingIssues.length})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <DroppableSection
                  id="todo"
                  emptyText="Nothing on the horizon"
                  hasItems={todoIssues.length > 0 || pendingIssues.length > 0}
                  isDraggingActive={!!activeId}
                >
                  {pendingIssues.map((p) => (
                    <PendingIssueCard key={p.id} title={p.title} />
                  ))}
                  {todoIssues.map((issue) => (
                    <DraggableCard key={issue.id} issue={issue} isTodo />
                  ))}
                </DroppableSection>
              </AccordionContent>
            </AccordionItem>

            {/* Done */}
            <AccordionItem value="done" className="border-none space-y-2">
              <AccordionTrigger className="hover:no-underline py-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-indigo-500" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Done ({doneIssues.length})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <DroppableSection
                  id="done"
                  emptyText="No completed issues found"
                  hasItems={doneIssues.length > 0}
                  isDraggingActive={!!activeId}
                >
                  {doneIssues.map((issue) => (
                    <DraggableCard key={issue.id} issue={issue} />
                  ))}
                </DroppableSection>
              </AccordionContent>
            </AccordionItem>

            {myIssues.length === 0 && pendingIssues.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground/50">
                <AlertCircle className="size-8 mb-2" />
                <p className="text-sm">No issues assigned to you</p>
              </div>
            )}
          </Accordion>
        )}

        <DragOverlay dropAnimation={null}>
          {activeIssue && (
            <div className="rotate-1 opacity-90 drop-shadow-2xl">
              <IssueCard issue={activeIssue} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </section>
  );
}
