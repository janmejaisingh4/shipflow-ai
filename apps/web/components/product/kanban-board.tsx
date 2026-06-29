"use client";
import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { trpc } from "~/trpc/client";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import { PriorityBadge } from "./badges";
type Status = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
type Task = {
  id: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: Status;
  position: number;
  estimate: number | null;
  assignee: string | null;
  labels: string[];
  acceptanceCriteria: string[];
  type: "EPIC" | "TASK" | "SUBTASK";
};
const columns: { status: Status; label: string; color: string }[] = [
  { status: "TODO", label: "Todo", color: "bg-slate-400" },
  { status: "IN_PROGRESS", label: "In progress", color: "bg-blue-500" },
  { status: "REVIEW", label: "Review", color: "bg-amber-500" },
  { status: "DONE", label: "Done", color: "bg-emerald-500" },
];
export function KanbanBoard({ prdId }: { prdId: string }) {
  const [search, setSearch] = useState("");
  const query = trpc.task.list.useQuery({ prdId, search });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selected, setSelected] = useState<Task | null>(null);
  const move = trpc.task.move.useMutation({ onError: () => query.refetch() });
  useEffect(() => {
    if (query.data) setTasks(query.data);
  }, [query.data]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const progress = tasks.length
    ? Math.round((tasks.filter((t) => t.status === "DONE").length / tasks.length) * 100)
    : 0;
  function dragEnd(event: DragEndEvent) {
    const id = String(event.active.id);
    const target = String(event.over?.id ?? "") as Status;
    if (!columns.some((c) => c.status === target)) return;
    const current = tasks.find((t) => t.id === id);
    if (!current || current.status === target) return;
    const position = tasks.filter((t) => t.status === target).length;
    setTasks((all) => all.map((t) => (t.id === id ? { ...t, status: target, position } : t)));
    move.mutate({ id, status: target, position });
  }
  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Engineering board</h1>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-muted-foreground">{progress}% complete</span>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks…"
              className="w-64 pl-9"
            />
          </div>
          <button className="grid size-9 place-items-center rounded-md border">
            <SlidersHorizontal className="size-4" />
          </button>
        </div>
      </div>
      <DndContext sensors={sensors} onDragEnd={dragEnd}>
        <div className="grid gap-4 lg:grid-cols-4">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              {...column}
              tasks={tasks.filter((t) => t.status === column.status)}
              onSelect={setSelected}
            />
          ))}
        </div>
      </DndContext>
      <TaskDrawer task={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
function KanbanColumn({
  status,
  label,
  color,
  tasks,
  onSelect,
}: {
  status: Status;
  label: string;
  color: string;
  tasks: Task[];
  onSelect: (t: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      className={`min-h-[520px] rounded-xl border bg-muted/30 p-3 transition ${isOver ? "border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20" : ""}`}
    >
      <header className="mb-3 flex items-center gap-2 px-1">
        <span className={`size-2 rounded-full ${color}`} />
        <h2 className="text-sm font-medium">{label}</h2>
        <Badge variant="secondary" className="ml-auto">
          {tasks.length}
        </Badge>
      </header>
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onClick={() => onSelect(task)} />
        ))}
      </div>
    </section>
  );
}
function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });
  return (
    <motion.button
      ref={setNodeRef}
      layout
      onClick={onClick}
      {...listeners}
      {...attributes}
      style={{
        transform: transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined,
      }}
      className={`w-full rounded-lg border bg-card p-3 text-left shadow-xs transition hover:border-indigo-300 hover:shadow-sm ${isDragging ? "z-50 opacity-60 shadow-lg" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <PriorityBadge priority={task.priority} />
      </div>
      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {task.labels.slice(0, 2).map((l) => (
          <Badge key={l} variant="outline" className="text-[10px]">
            {l}
          </Badge>
        ))}
        {task.estimate && (
          <span className="ml-auto text-[11px] text-muted-foreground">{task.estimate} pts</span>
        )}
      </div>
    </motion.button>
  );
}
function TaskDrawer({ task, onClose }: { task: Task | null; onClose: () => void }) {
  return (
    <Sheet open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{task?.title}</SheetTitle>
          <SheetDescription>
            {task?.type.toLowerCase()} · {task?.estimate ?? "Unestimated"} points
          </SheetDescription>
        </SheetHeader>
        {task && (
          <div className="space-y-6 p-5">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Description</p>
              <p className="mt-2 whitespace-pre-wrap text-sm">{task.description}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Acceptance criteria
              </p>
              <ul className="mt-2 space-y-2 text-sm">
                {task.acceptanceCriteria.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span>✓</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex gap-2">
              <PriorityBadge priority={task.priority} />
              {task.labels.map((l) => (
                <Badge key={l} variant="outline">
                  {l}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
