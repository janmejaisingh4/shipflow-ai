"use client";
import Link from "next/link";
import { useState } from "react";
import { Search, Plus, Inbox } from "lucide-react";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Card } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import { PriorityBadge, StatusBadge } from "./badges";
export function FeatureRequestTable() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");
  const query = trpc.featureRequest.list.useQuery({
    search,
    page,
    pageSize: 10,
    status: status
      ? (status as
          | "DRAFT"
          | "NEEDS_CLARIFICATION"
          | "READY_FOR_PRD"
          | "PRD_GENERATED"
          | "TASKS_GENERATED")
      : undefined,
  });
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search feature requests…"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="NEEDS_CLARIFICATION">Needs clarification</option>
          <option value="READY_FOR_PRD">Ready for PRD</option>
          <option value="PRD_GENERATED">PRD generated</option>
          <option value="TASKS_GENERATED">Tasks generated</option>
        </select>
        <Button asChild className="bg-indigo-600">
          <Link href="/dashboard/feature-requests/new">
            <Plus />
            New request
          </Link>
        </Button>
      </div>
      {query.isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : query.data?.items.length ? (
        <Card className="overflow-hidden">
          <div className="divide-y">
            {query.data.items.map((item) => (
              <Link
                key={item.id}
                href={`/dashboard/feature-requests/${item.id}`}
                className="grid gap-3 p-4 transition hover:bg-muted/50 md:grid-cols-[1fr_auto_auto_auto] md:items-center"
              >
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">{item.project.name}</span>
                <PriorityBadge priority={item.priority} />
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </div>
        </Card>
      ) : (
        <div className="grid min-h-72 place-items-center rounded-xl border border-dashed">
          <div className="text-center">
            <Inbox className="mx-auto size-9 text-muted-foreground" />
            <p className="mt-3 font-medium">No feature requests found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Capture your first product idea to begin discovery.
            </p>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{query.data?.total ?? 0} requests</span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= (query.data?.pages ?? 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
