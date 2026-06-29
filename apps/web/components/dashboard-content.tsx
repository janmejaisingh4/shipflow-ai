"use client";
import Link from "next/link";
import { ArrowRight, Building2, FolderKanban, Plus, Users, Warehouse } from "lucide-react";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
const cards = [
  ["Organizations", "organizations", Building2, "Active teams"],
  ["Workspaces", "workspaces", Warehouse, "Across organizations"],
  ["Projects", "projects", FolderKanban, "In progress"],
  ["Members", "members", Users, "Collaborators"],
] as const;
export function DashboardContent() {
  const stats = trpc.dashboard.stats.useQuery();
  const recent = trpc.dashboard.recentProjects.useQuery();
  const activity = trpc.dashboard.activity.useQuery();
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">OVERVIEW</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Good morning, let’s ship.</h1>
          <p className="mt-2 text-muted-foreground">
            Here’s what’s moving across your product organization.
          </p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-500">
          <Plus />
          Create project
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, key, Icon, hint]) => (
          <Card key={label} className="shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{label}</CardDescription>
              <div className="rounded-lg bg-muted p-2">
                <Icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              {stats.isLoading ? (
                <Skeleton className="h-9 w-14" />
              ) : (
                <p className="text-3xl font-semibold">{stats.data?.[key] ?? 0}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent projects</CardTitle>
              <CardDescription className="mt-1">Your team’s latest work</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/projects">
                View all <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {recent.isLoading ? (
              [...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : recent.data?.length ? (
              recent.data.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center gap-4 rounded-lg p-3 hover:bg-muted/60"
                >
                  <div className="grid size-10 place-items-center rounded-lg border bg-background">
                    <FolderKanban className="size-4 text-indigo-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{project.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {project.workspace.organization.name} · {project.workspace.name}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <Empty label="No projects yet" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Updates from your workspace</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {activity.isLoading ? (
              <Skeleton className="h-36 w-full" />
            ) : activity.data?.length ? (
              activity.data.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="mt-1.5 size-2 rounded-full bg-indigo-500 ring-4 ring-indigo-500/10" />
                  <div>
                    <p className="text-sm">{item.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                </div>
              ))
            ) : (
              <Empty label="Activity will appear here" />
            )}
          </CardContent>
        </Card>
      </div>
      <div>
        <h2 className="text-lg font-semibold">Quick actions</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {([
            ["Create workspace", "Group projects around a product or team", Warehouse],
            ["Invite members", "Bring your team into ShipFlow", Users],
            ["Create project", "Start planning your next release", FolderKanban],
          ] as const).map(([title, detail, Icon]) => (
            <button
              key={String(title)}
              className="flex items-center gap-4 rounded-xl border bg-card p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-medium">{String(title)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{String(detail)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
function Empty({ label }: { label: string }) {
  return (
    <div className="grid min-h-28 place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
      {label}
    </div>
  );
}
