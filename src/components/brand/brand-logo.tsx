import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

/**
 * Brand lockup modeled after the physical MG FITNESS GYM signage,
 * styled in the gym's electric green & obsidian black theme.
 */
export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[var(--radius-sm)] border border-accent/60 bg-slate-panel px-1 py-0.5 shadow-[0_0_15px_rgba(34,197,94,0.22)]"
      >
        <span className="font-display text-[13px] font-extrabold leading-none tracking-[0.18em] text-foreground">
          MG
        </span>
        <span className="my-0.5 w-full rounded-[1px] bg-accent px-0.5 text-center font-sans text-[5px] font-extrabold uppercase tracking-[0.14em] text-accent-foreground">
          FITNESS
        </span>
        <span className="font-display text-[11px] font-extrabold leading-none tracking-[0.14em] text-foreground">
          GYM
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-wider text-foreground uppercase">
            MG Fitness <span className="text-accent">GYM</span>
          </span>
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground">
            Law Gate &bull; Near LPU
          </span>
        </span>
      )}
    </span>
  );
}
