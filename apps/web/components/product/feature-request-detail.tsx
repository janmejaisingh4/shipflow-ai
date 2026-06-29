"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import { ChatWindow } from "./chat-window";
import { PriorityBadge, StatusBadge } from "./badges";
export function FeatureRequestDetail({ id }: { id: string }) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const query = trpc.featureRequest.get.useQuery(
    { id },
    {
      refetchInterval: (q) =>
        q.state.data?.workflows[0]?.status === "RUNNING" ||
        q.state.data?.workflows[0]?.status === "QUEUED"
          ? 1500
          : false,
    },
  );
  const submit = trpc.featureRequest.submit.useMutation({
    onSuccess: () => {
      toast.success("Clarification agent queued");
      utils.featureRequest.get.invalidate({ id });
    },
  });
  const resolve = trpc.clarification.resolve.useMutation({
    onSuccess: () => utils.featureRequest.get.invalidate({ id }),
  });
  const generate = trpc.prd.generate.useMutation({
    onSuccess: () => {
      toast.success("PRD generation queued");
      utils.featureRequest.get.invalidate({ id });
    },
  });
  const remove = trpc.featureRequest.delete.useMutation({
    onSuccess: () => router.push("/dashboard/feature-requests"),
  });
  if (query.isLoading) return <Skeleton className="h-[600px]" />;
  if (!query.data) return <p>Feature request not found.</p>;
  const item = query.data;
  const pending = item.workflows[0];
  const allAnswered =
    item.clarifications.length > 0 && item.clarifications.every((q) => q.resolved);
  const latestPrd = item.prds[0];
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/feature-requests">
            <ArrowLeft />
            Requests
          </Link>
        </Button>
        <Button variant="ghost" className="text-destructive" onClick={() => remove.mutate({ id })}>
          <Trash2 />
          Delete
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap gap-2">
              <PriorityBadge priority={item.priority} />
              <StatusBadge status={item.status} />
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight">{item.title}</h1>
            <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{item.description}</p>
          </div>
          {pending && ["QUEUED", "RUNNING"].includes(pending.status) && (
            <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
              <Loader2 className="size-4 animate-spin" />
              <div className="flex-1">
                <p className="font-medium">
                  {pending.type} is {pending.status.toLowerCase()}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-200">
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${pending.progress}%` }}
                  />
                </div>
              </div>
            </div>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-5 text-indigo-600" />
                AI clarification
              </CardTitle>
            </CardHeader>
            <CardContent>
              {item.clarifications.length ? (
                <ChatWindow featureRequestId={id} messages={item.clarifications} />
              ) : (
                <div className="py-10 text-center">
                  <p className="text-sm text-muted-foreground">
                    Let the AI PM review this request and identify missing context.
                  </p>
                  <Button
                    className="mt-4"
                    onClick={() => submit.mutate({ id })}
                    disabled={submit.isPending}
                  >
                    <Sparkles />
                    Start clarification
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <aside className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Discovery progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Step done label="Request captured" />
              <Step done={item.clarifications.length > 0} label="Clarification" />
              <Step done={Boolean(latestPrd)} label="PRD generated" />
              <Step done={item.status === "TASKS_GENERATED"} label="Engineering plan" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Next action</CardTitle>
            </CardHeader>
            <CardContent>
              {latestPrd ? (
                <Button asChild className="w-full">
                  <Link href={`/dashboard/prds/${latestPrd.id}`}>
                    <FileText />
                    Open PRD v{latestPrd.version}
                  </Link>
                </Button>
              ) : allAnswered || item.status === "READY_FOR_PRD" ? (
                <Button
                  className="w-full bg-indigo-600"
                  onClick={() => {
                    resolve.mutate({ featureRequestId: id });
                    generate.mutate({ featureRequestId: id });
                  }}
                >
                  <Sparkles />
                  Generate PRD
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Answer the clarification questions to unlock PRD generation.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
function Step({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`size-2 rounded-full ${done ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
      />
      <span className={done ? "" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}
