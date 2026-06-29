"use client";
import Link from "next/link";
import { FileText } from "lucide-react";
import { trpc } from "~/trpc/client";
import { Card, CardContent } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
export function PrdList() {
  const query = trpc.prd.list.useQuery();
  if (query.isLoading)
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
    );
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {query.data?.map((prd) => (
        <Link key={prd.id} href={`/dashboard/prds/${prd.id}`}>
          <Card className="h-full transition hover:border-indigo-300">
            <CardContent className="pt-6">
              <div className="grid size-10 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                <FileText className="size-5" />
              </div>
              <p className="mt-4 font-medium">{prd.featureRequest.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                v{prd.version} · {prd._count.tasks} tasks · {prd.featureRequest.project.name}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
