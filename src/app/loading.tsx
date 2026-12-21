export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6">
      <div className="h-8 w-48 animate-pulse rounded-[var(--radius-md)] bg-elevated" />
      <div className="h-44 w-full animate-pulse rounded-[var(--radius-lg)] bg-surface" />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="h-36 animate-pulse rounded-[var(--radius-lg)] bg-surface" />
        <div className="h-36 animate-pulse rounded-[var(--radius-lg)] bg-surface" />
        <div className="h-36 animate-pulse rounded-[var(--radius-lg)] bg-surface" />
      </div>
    </div>
  );
}
