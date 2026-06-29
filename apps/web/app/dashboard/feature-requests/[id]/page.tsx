import { FeatureRequestDetail } from "~/components/product/feature-request-detail";
export default async function FeatureRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FeatureRequestDetail id={id} />;
}
