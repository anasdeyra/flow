import { useState } from "react";
import {
  Sparkles,
  ExternalLink,
  Check,
  MessageSquare,
  AlertTriangle,
  CircleDashed,
  CheckCircle2,
  XCircle,
  ThumbsUp,
  ArrowRight,
  GitBranch,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "@/lib/date-utils";

interface TriageResult {
  summary: string;
  risks: string[];
  draftComment: string;
}

function PipelineStatus({ status }: { status: string | null }) {
  if (!status) return null;

  const config: Record<string, { icon: any; color: string; label: string }> = {
    success: { icon: CheckCircle2, color: "text-emerald-500", label: "Passed" },
    failed: { icon: XCircle, color: "text-red-500", label: "Failed" },
    running: {
      icon: CircleDashed,
      color: "text-blue-500 animate-spin",
      label: "Running",
    },
    pending: { icon: Clock, color: "text-amber-500", label: "Pending" },
    canceled: {
      icon: XCircle,
      color: "text-muted-foreground",
      label: "Canceled",
    },
    skipped: {
      icon: ArrowRight,
      color: "text-muted-foreground",
      label: "Skipped",
    },
  };

  const {
    icon: Icon,
    color,
    label,
  } = config[status] || {
    icon: CircleDashed,
    color: "text-muted-foreground",
    label: status,
  };

  return (
    <div
      className={cn("flex items-center justify-center", color)}
      title={`Pipeline: ${label}`}
    >
      <Icon className="size-4" />
    </div>
  );
}

type MRData = {
  id: number;
  iid: number;
  title: string;
  projectId: number;
  projectName: string;
  webUrl: string;
  authorName: string;
  authorAvatarUrl: string | null;
  createdAt: string;
  pipelineStatus: string | null;
  labels: string[];
  hasConflicts: boolean;
  userNotesCount: number;
  upvotes: number;
  isDraft: boolean;
  isApproved: boolean;
  hasUnresolvedThreads: boolean;
  sourceBranch: string;
  targetBranch: string;
};

interface FilterButtonsProps {
  showDrafts: boolean;
  setShowDrafts: (val: boolean) => void;
  showApproved: boolean;
  setShowApproved: (val: boolean) => void;
  showBlockingOnly: boolean;
  setShowBlockingOnly: (val: boolean) => void;
  className?: string;
}

function FilterButtons({
  showDrafts,
  setShowDrafts,
  showApproved,
  setShowApproved,
  showBlockingOnly,
  setShowBlockingOnly,
  className,
}: FilterButtonsProps) {
  return (
    <div
      className={cn(
        "flex gap-1.5 p-0.5 rounded-lg bg-foreground/[0.03] border border-foreground/[0.04]",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-6 px-2 text-[10px] rounded-md transition-all font-semibold",
          showDrafts
            ? "bg-background shadow-xs text-foreground"
            : "text-muted-foreground/50 hover:text-muted-foreground",
        )}
        onClick={() => setShowDrafts(!showDrafts)}
      >
        Drafts
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-6 px-2 text-[10px] rounded-md transition-all font-semibold",
          showApproved
            ? "bg-background shadow-xs text-foreground"
            : "text-muted-foreground/50 hover:text-muted-foreground",
        )}
        onClick={() => setShowApproved(!showApproved)}
      >
        Approved
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-6 px-2 text-[10px] rounded-md transition-all font-semibold",
          showBlockingOnly
            ? "bg-background shadow-xs text-foreground"
            : "text-muted-foreground/50 hover:text-muted-foreground",
        )}
        onClick={() => setShowBlockingOnly(!showBlockingOnly)}
      >
        Blocking
      </Button>
    </div>
  );
}

function QueueSection({
  title,
  count,
  actions,
  children,
}: {
  title: string;
  count?: number;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          {title} {count !== undefined ? `(${count})` : ""}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

interface MRCardProps {
  mr: MRData;
  onApproved: (mrId: number) => void;
}

function MRCard({ mr, onApproved }: MRCardProps) {
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [triaging, setTriaging] = useState(false);
  const [approving, setApproving] = useState(false);

  const getDiff = api.integrations.gitlab.getMRDiff.useQuery(
    [`mr-diff-${mr.projectId}-${mr.iid}`],
    { params: { projectId: mr.projectId, mrIid: mr.iid } },
    { queryKey: [`mr-diff-${mr.projectId}-${mr.iid}`], enabled: false },
  );

  const triageMR = api.integrations.ai.triageMR.useMutation();
  const approveMR = api.integrations.gitlab.approveMR.useMutation();
  const requestChanges = api.integrations.gitlab.requestChangesMR.useMutation();

  async function handleTriage() {
    setTriaging(true);
    try {
      const diffRes = await getDiff.refetch();
      const diff = diffRes.data?.body?.diff ?? "";
      const res = await triageMR.mutateAsync({
        body: { diff, mrDescription: mr.title },
      });
      if (res.status === 200) setTriage(res.body);
    } finally {
      setTriaging(false);
    }
  }

  async function handleApprove() {
    setApproving(true);
    try {
      await approveMR.mutateAsync({
        params: { projectId: mr.projectId, mrIid: mr.iid },
        body: {},
      });
      onApproved(mr.id);
    } finally {
      setApproving(false);
    }
  }

  async function handleRequestChanges() {
    if (!triage?.draftComment) return;
    await requestChanges.mutateAsync({
      params: { projectId: mr.projectId, mrIid: mr.iid },
      body: { comment: triage.draftComment },
    });
    onApproved(mr.id);
  }

  return (
    <Card className="group relative border-foreground/[0.04] bg-background hover:bg-foreground/[0.01] transition-all duration-300 rounded-2xl overflow-hidden shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {mr.isDraft && (
                <Badge
                  variant="outline"
                  className="text-[10px] h-4.5 px-1.5 bg-foreground/[0.03] text-muted-foreground/60 border-foreground/10 font-bold uppercase tracking-wider"
                >
                  Draft
                </Badge>
              )}
              {mr.isApproved && (
                <Badge className="text-[10px] h-4.5 px-1.5 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-bold uppercase tracking-wider">
                  Approved
                </Badge>
              )}
              <h3 className="text-sm font-bold tracking-tight text-foreground/90 group-hover:text-primary transition-colors truncate">
                {mr.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground/60 font-medium">
              <div className="flex items-center gap-1.5 bg-foreground/[0.02] px-1.5 py-0.5 rounded-md">
                {mr.authorAvatarUrl ? (
                  <img
                    src={mr.authorAvatarUrl}
                    className="size-4 rounded-full"
                    alt={mr.authorName}
                  />
                ) : (
                  <div className="size-4 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary">
                    {mr.authorName[0]}
                  </div>
                )}
                <span className="text-muted-foreground/80">
                  {mr.authorName}
                </span>
              </div>
              <span className="opacity-40">•</span>
              <span className="tracking-tight opacity-70">
                {formatDistanceToNow(mr.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <PipelineStatus status={mr.pipelineStatus} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="flex flex-col gap-3">
          {/* Branch & Labels Info */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground/50 bg-foreground/[0.02] px-2 py-0.5 rounded-lg border border-foreground/[0.03]">
              <GitBranch className="size-3" />
              <span className="truncate max-w-[140px] tracking-tight">
                {mr.sourceBranch}
              </span>
              <ArrowRight className="size-2.5 mx-0.5 opacity-30" />
              <span className="truncate max-w-[100px] tracking-tight">
                {mr.targetBranch}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              {mr.hasConflicts && (
                <div className="flex items-center gap-1.5 text-red-500 font-semibold animate-pulse">
                  <AlertTriangle className="size-3.5" />
                  Conflicts
                </div>
              )}
              <div className="flex items-center gap-3 text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="size-3.5" />
                  {mr.userNotesCount}
                  {mr.hasUnresolvedThreads && (
                    <span className="text-amber-500 font-bold ml-0.5">(!)</span>
                  )}
                </div>
                {mr.upvotes > 0 && (
                  <div className="flex items-center gap-1.5">
                    <ThumbsUp className="size-3.5" />
                    {mr.upvotes}
                  </div>
                )}
              </div>
            </div>
          </div>

          {mr.labels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {mr.labels.map((label) => (
                <Badge
                  key={label}
                  variant="secondary"
                  className="text-[10px] px-2 py-0 h-4.5 bg-foreground/5 hover:bg-foreground/10 text-muted-foreground/80 border-transparent transition-colors"
                >
                  {label}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-4 text-[11px] font-bold text-muted-foreground/60 hover:text-foreground hover:bg-foreground/[0.03] border border-foreground/[0.04] rounded-lg transition-all"
              onClick={() => window.open(mr.webUrl, "_blank")}
            >
              <ExternalLink className="size-3.5 mr-2 opacity-40" />
              Git
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-4 text-[11px] font-bold text-primary/70 hover:text-primary hover:bg-primary/5 border border-primary/10 rounded-lg transition-all"
              onClick={handleTriage}
              disabled={triaging || !!triage}
            >
              <Sparkles className="size-3.5 mr-2 opacity-60" />
              {triaging ? "Triaging…" : "AI Triage"}
            </Button>
          </div>
        </div>

        {triage && (
          <Accordion type="single" defaultValue="triage" collapsible>
            <AccordionItem
              value="triage"
              className="border border-foreground/5 rounded-lg"
            >
              <AccordionTrigger className="px-3 py-2 text-xs font-medium hover:no-underline">
                AI Triage Result
              </AccordionTrigger>
              <AccordionContent className="px-3 pb-3 space-y-3">
                <p className="text-sm text-muted-foreground">
                  {triage.summary}
                </p>

                {triage.risks.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {triage.risks.map((risk, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-amber-500 border-amber-500/30 bg-amber-500/5 text-xs"
                      >
                        <AlertTriangle className="size-3 mr-1" />
                        {risk}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="rounded-md bg-muted/40 p-2.5 text-xs font-mono text-muted-foreground leading-relaxed">
                  {triage.draftComment}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleApprove}
                    disabled={approving}
                  >
                    <Check className="size-3.5 mr-1.5" />
                    {approving ? "Approving…" : "Approve & Submit"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRequestChanges}
                    disabled={requestChanges.isPending}
                  >
                    <MessageSquare className="size-3.5 mr-1.5" />
                    Request Changes
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}

function MRCardSkeleton() {
  return (
    <Card className="border-foreground/[0.04] bg-background rounded-2xl overflow-hidden shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-12 rounded-md" />
              <Skeleton className="h-5 w-3/4 rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded-md" />
              <Skeleton className="h-3 w-16 rounded-md" />
            </div>
          </div>
          <Skeleton className="size-4 rounded-full shrink-0" />
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-40 rounded-lg" />
            <Skeleton className="h-4 w-20 rounded-md" />
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="h-4.5 w-14 rounded-md" />
            <Skeleton className="h-4.5 w-16 rounded-md" />
            <Skeleton className="h-4.5 w-12 rounded-md" />
          </div>
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewQueue() {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [showDrafts, setShowDrafts] = useState(true);
  const [showApproved, setShowApproved] = useState(false);
  const [showBlockingOnly, setShowBlockingOnly] = useState(false);

  const { data, isLoading } = api.integrations.gitlab.getMRsForReview.useQuery(
    ["gitlab-mrs-review"],
    {},
    { queryKey: ["gitlab-mrs-review"], refetchInterval: 30_000 },
  );

  const rawMrs = (data?.status === 200 ? data.body : []).filter(
    (mr) => !dismissed.has(mr.id),
  );

  const mrs = rawMrs.filter((mr) => {
    if (!showDrafts && mr.isDraft) return false;
    if (!showApproved && mr.isApproved) return false;
    if (showBlockingOnly && !mr.hasUnresolvedThreads) return false;
    return true;
  });

  const hasApprovedMrs = rawMrs.some((mr) => mr.isApproved);

  function handleApproved(mrId: number) {
    setDismissed((prev) => new Set([...prev, mrId]));
  }

  if (isLoading) {
    return (
      <QueueSection
        title="Awaiting Review"
        actions={
          <FilterButtons
            showDrafts={showDrafts}
            setShowDrafts={setShowDrafts}
            showApproved={showApproved}
            setShowApproved={setShowApproved}
            showBlockingOnly={showBlockingOnly}
            setShowBlockingOnly={setShowBlockingOnly}
            className="opacity-50 pointer-events-none"
          />
        }
      >
        <div className="space-y-3">
          <MRCardSkeleton />
          <MRCardSkeleton />
        </div>
      </QueueSection>
    );
  }

  if (mrs.length === 0) {
    return (
      <QueueSection
        title="Awaiting Review"
        actions={
          <FilterButtons
            showDrafts={showDrafts}
            setShowDrafts={setShowDrafts}
            showApproved={showApproved}
            setShowApproved={setShowApproved}
            showBlockingOnly={showBlockingOnly}
            setShowBlockingOnly={setShowBlockingOnly}
          />
        }
      >
        <div className="flex flex-col items-center justify-center py-10 px-4 rounded-2xl border border-dashed border-foreground/10 bg-muted/5 transition-all duration-500">
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-foreground/5 blur-2xl rounded-full" />
            <div className="relative size-12 rounded-2xl bg-background/50 border border-foreground/5 flex items-center justify-center shadow-sm">
              <CheckCircle2 className="size-6 text-muted-foreground/40" />
            </div>
          </div>
          <div className="text-center space-y-1.5">
            <h3 className="text-xs font-bold text-foreground/70 tracking-tight">
              Queue Clear
            </h3>
            <p className="text-[10px] text-muted-foreground/40 font-medium leading-relaxed max-w-[180px]">
              No merge requests awaiting your attention right now.
            </p>
            {hasApprovedMrs && !showApproved && (
              <Button
                variant="link"
                size="sm"
                className="text-[11px] text-primary/60 hover:text-primary mt-2"
                onClick={() => setShowApproved(true)}
              >
                Show already approved MRs
              </Button>
            )}
          </div>
        </div>
      </QueueSection>
    );
  }

  return (
    <QueueSection
      title="Awaiting Review"
      count={mrs.length}
      actions={
        <FilterButtons
          showDrafts={showDrafts}
          setShowDrafts={setShowDrafts}
          showApproved={showApproved}
          setShowApproved={setShowApproved}
          showBlockingOnly={showBlockingOnly}
          setShowBlockingOnly={setShowBlockingOnly}
        />
      }
    >
      <div className="space-y-3">
        {mrs.map((mr) => (
          <MRCard key={mr.id} mr={mr} onApproved={handleApproved} />
        ))}
      </div>
    </QueueSection>
  );
}
