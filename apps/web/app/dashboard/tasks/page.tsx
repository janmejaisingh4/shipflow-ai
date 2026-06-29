"use client";
import { useSearchParams } from "next/navigation";
import { KanbanBoard } from "~/components/product/kanban-board";
export default function Tasks() {
  const prd = useSearchParams().get("prd");
  if (!prd)
    return (
      <div className="grid min-h-96 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">
        Open a PRD and generate its engineering plan to view the board.
      </div>
    );
  return <KanbanBoard prdId={prd} />;
}
