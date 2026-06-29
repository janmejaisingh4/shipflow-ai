import { MarkdownEditor } from "~/components/product/markdown-editor";
export default async function PrdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarkdownEditor id={id} />;
}
