import { FeatureRequestTable } from "~/components/product/feature-request-table";
export default function FeatureRequests() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-indigo-600">PRODUCT DISCOVERY</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Feature requests</h1>
        <p className="mt-2 text-muted-foreground">
          Capture customer problems and turn them into build-ready plans.
        </p>
      </div>
      <FeatureRequestTable />
    </div>
  );
}
