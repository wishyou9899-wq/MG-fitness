"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface GalleryItemView {
  id: string;
  type: "image" | "video";
  secureUrl: string;
  caption: string;
  altText: string;
  category: string;
}

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "equipment", label: "Equipment" },
  { key: "workouts", label: "Workouts" },
  { key: "transformations", label: "Transformations" },
  { key: "events", label: "Events" },
] as const;

export function GalleryGrid({ items }: { items: GalleryItemView[] }) {
  const [category, setCategory] = useState<string>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered =
    category === "all"
      ? items
      : items.filter((item) => item.category === category);

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length,
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filtered.length]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => {
              setCategory(cat.key);
              setActiveIndex(null);
            }}
            className={cn(
              "min-h-10 rounded-full border px-4 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
              category === cat.key
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border-strong bg-surface text-foreground-secondary hover:border-accent/60 hover:text-foreground",
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-10 text-center">
          <p className="text-sm text-muted-foreground">
            No media items published in this category yet. Staff can upload
            or add items from the Admin Gallery manager.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface text-left transition-all hover:border-accent/60 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-elevated">
                {item.type === "video" ? (
                  <video
                    src={item.secureUrl}
                    preload="none"
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.secureUrl}
                    alt={item.altText}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              {item.caption && (
                <div className="p-3.5">
                  <p className="text-sm font-medium text-foreground">
                    {item.caption}
                  </p>
                  <p className="mt-0.5 text-xs uppercase tracking-wider text-accent">
                    {item.category}
                  </p>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.altText}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setActiveIndex(null)}
            className="fixed right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground hover:border-accent cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous media"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null
                      ? 0
                      : (prev - 1 + filtered.length) % filtered.length,
                  )
                }
                className="fixed left-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground hover:border-accent cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next media"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % filtered.length,
                  )
                }
                className="fixed right-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-foreground hover:border-accent cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-h-[85dvh] max-w-4xl space-y-3 text-center">
            {activeItem.type === "video" ? (
              <video
                src={activeItem.secureUrl}
                controls
                className="max-h-[75dvh] rounded-[var(--radius-lg)]"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeItem.secureUrl}
                alt={activeItem.altText}
                className="max-h-[75dvh] rounded-[var(--radius-lg)] object-contain"
              />
            )}
            {activeItem.caption && (
              <p className="text-sm text-foreground-secondary">
                {activeItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
