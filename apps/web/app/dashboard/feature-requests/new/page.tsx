import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { FeatureRequestForm } from "~/components/product/feature-request-form";
export default function NewFeatureRequest() {
  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>New feature request</CardTitle>
          <CardDescription>
            Capture the problem clearly. The AI PM will help uncover anything missing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FeatureRequestForm />
        </CardContent>
      </Card>
    </div>
  );
}
