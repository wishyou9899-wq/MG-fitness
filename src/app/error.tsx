"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-danger">
        Unexpected Error
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
        Something Went Wrong
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        We hit an unexpected issue loading this page. Please try again or return
        to the homepage.
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Try Again</Button>
        <Button asChild variant="outline">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </div>
  );
}
