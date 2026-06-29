import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
const priorityStyles = {
  LOW: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  MEDIUM: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  HIGH: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  URGENT: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};
const statusStyles = {
  DRAFT: "bg-muted text-muted-foreground",
  NEEDS_CLARIFICATION: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  READY_FOR_PRD: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  PRD_GENERATED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  TASKS_GENERATED: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
};
export function PriorityBadge({ priority }: { priority: keyof typeof priorityStyles }) {
  return (
    <Badge variant="secondary" className={cn("border-0", priorityStyles[priority])}>
      {priority.toLowerCase()}
    </Badge>
  );
}
export function StatusBadge({ status }: { status: keyof typeof statusStyles }) {
  return (
    <Badge variant="secondary" className={cn("border-0", statusStyles[status])}>
      {status.replaceAll("_", " ").toLowerCase()}
    </Badge>
  );
}
