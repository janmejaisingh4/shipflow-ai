import { PrdList } from "~/components/product/prd-list";
export default function Prds() {
  return (
    <div className="mx-auto max-w-7xl">
      <p className="text-sm font-medium text-indigo-600">PRODUCT DOCUMENTS</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">PRDs</h1>
      <p className="mb-8 mt-2 text-muted-foreground">
        Versioned requirements generated from clarified requests.
      </p>
      <PrdList />
    </div>
  );
}
