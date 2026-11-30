"use client";

import { AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function RouteErrorFallback({
  reset,
  className,
}: {
  reset: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center px-4 py-12 sm:px-6 sm:py-16",
        className,
      )}
      role="alert"
      aria-live="polite"
    >
      <section className="w-full max-w-2xl overflow-hidden rounded-xl border border-border-color bg-background shadow-sm">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
          <div
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger sm:size-20"
          >
            <AlertTriangle className="size-8 sm:size-9" strokeWidth={1.7} />
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-danger">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-danger" />
              Page error
            </span>
            <h1 className="mt-2 text-xl font-bold leading-tight text-foreground sm:text-2xl">
              We couldn’t load this page
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Something interrupted the page. Try again, or continue browsing the store.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Try again
              </button>
              <Link
                href="/shop"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border-color bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Browse the shop
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
