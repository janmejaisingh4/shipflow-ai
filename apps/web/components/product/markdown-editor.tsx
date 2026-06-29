"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Download, History, KanbanSquare, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
export function MarkdownEditor({ id }: { id: string }) {
  const query = trpc.prd.get.useQuery({ id });
  const [markdown, setMarkdown] = useState("");
  const update = trpc.prd.update.useMutation({
    onSuccess: () => toast.success("New PRD version saved"),
  });
  const generate = trpc.task.generate.useMutation({
    onSuccess: () => toast.success("Engineering plan queued"),
  });
  useEffect(() => {
    if (query.data) setMarkdown(query.data.markdown);
  }, [query.data]);
  const headings = useMemo(
    () =>
      markdown
        .split("\n")
        .filter((line) => /^#{1,3}\s/.test(line))
        .map((line) => line.replace(/^#+\s/, "")),
    [markdown],
  );
  function download(content: string, name: string, type: string, base64 = false) {
    const a = document.createElement("a");
    a.href = base64
      ? `data:${type};base64,${content}`
      : URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
  }
  const markdownExport = trpc.prd.exportMarkdown.useQuery({ id }, { enabled: false });
  const pdfExport = trpc.prd.exportPDF.useQuery({ id }, { enabled: false });
  if (!query.data) return <p className="text-sm text-muted-foreground">Loading PRD…</p>;
  return (
    <div className="-m-4 md:-m-8">
      <header className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 border-b bg-background px-5 py-3">
        <div>
          <p className="font-medium">{query.data.featureRequest.title}</p>
          <p className="text-xs text-muted-foreground">PRD · Version {query.data.version}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const r = await markdownExport.refetch();
              if (r.data) download(r.data.content, r.data.filename, r.data.mimeType);
            }}
          >
            <Download />
            Markdown
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const r = await pdfExport.refetch();
              if (r.data) download(r.data.content, r.data.filename, r.data.mimeType, true);
            }}
          >
            <Download />
            PDF
          </Button>
          <Button size="sm" onClick={() => update.mutate({ id, markdown })}>
            <Save />
            Save
          </Button>
          <Button
            size="sm"
            className="bg-indigo-600"
            onClick={() => generate.mutate({ prdId: id })}
          >
            <Sparkles />
            Generate tasks
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/dashboard/tasks?prd=${id}`}>
              <KanbanSquare />
              Board
            </Link>
          </Button>
        </div>
      </header>
      <div className="grid min-h-[calc(100vh-129px)] xl:grid-cols-[200px_1fr_1fr]">
        <aside className="hidden border-r p-5 xl:block">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
            <History className="size-3" />
            Contents
          </p>
          {headings.map((h) => (
            <p key={h} className="mb-2 truncate text-xs text-muted-foreground">
              {h}
            </p>
          ))}
        </aside>
        <div className="border-r p-5">
          <Textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="min-h-[calc(100vh-180px)] resize-none border-0 font-mono text-sm shadow-none focus-visible:ring-0"
          />
        </div>
        <article className="prose prose-slate max-w-none overflow-auto p-8 dark:prose-invert">
          <ReactMarkdown>{markdown}</ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
