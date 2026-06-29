"use client";
import { Button } from "~/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="grid min-h-96 place-items-center">
      <div className="text-center">
        <p className="font-medium">We couldn’t load feature requests.</p>
        <Button className="mt-4" variant="outline" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
