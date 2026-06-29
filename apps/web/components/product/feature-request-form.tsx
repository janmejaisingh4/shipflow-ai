"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  businessValue: z.string().optional(),
  customerName: z.string().optional(),
  source: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  projectId: z.string().uuid("Select a project"),
});
type Values = z.infer<typeof schema>;
export function FeatureRequestForm() {
  const router = useRouter();
  const projects = trpc.project.listProjects.useQuery();
  const create = trpc.featureRequest.create.useMutation({
    onSuccess: (request) => {
      toast.success("Feature request created");
      router.push(`/dashboard/feature-requests/${request.id}`);
    },
    onError: (error) => toast.error(error.message),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { priority: "MEDIUM" } });
  return (
    <form onSubmit={handleSubmit((values) => create.mutate(values))} className="space-y-6">
      <Field label="Title" error={errors.title?.message}>
        <Input {...register("title")} placeholder="What should we build?" autoFocus />
      </Field>
      <Field label="Description" error={errors.description?.message}>
        <Textarea
          {...register("description")}
          rows={7}
          placeholder="Describe the user problem, desired outcome, and context…"
        />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Project" error={errors.projectId?.message}>
          <select
            {...register("projectId")}
            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
          >
            <option value="">Select project</option>
            {projects.data?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Priority">
          <select
            {...register("priority")}
            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
          >
            <option>LOW</option>
            <option>MEDIUM</option>
            <option>HIGH</option>
            <option>URGENT</option>
          </select>
        </Field>
        <Field label="Business value">
          <Input {...register("businessValue")} placeholder="Revenue, retention, efficiency…" />
        </Field>
        <Field label="Customer">
          <Input {...register("customerName")} placeholder="Optional customer name" />
        </Field>
        <Field label="Source">
          <Input {...register("source")} placeholder="Customer call, sales, internal…" />
        </Field>
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button disabled={create.isPending} className="bg-indigo-600">
          {create.isPending ? "Creating…" : "Create request"}
        </Button>
      </div>
    </form>
  );
}
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
