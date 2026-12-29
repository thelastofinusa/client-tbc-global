import type { LucideIcon } from "lucide-react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { cn } from "~/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <Frame
      className={cn(
        "flex flex-col rounded-2xl transition-colors",
        highlight && "ring-primary/35 border-primary/50 ring-1",
      )}
    >
      <FramePanel className="flex flex-1 flex-col justify-between gap-3 rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "font-mono text-[10px] font-medium tracking-[0.14em] uppercase",
              highlight ? "text-primary" : "text-muted-foreground",
            )}
          >
            {label}
          </span>
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-lg border",
              highlight
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-border/70 bg-muted/40 text-muted-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
        </div>

        <strong className="font-serif text-2xl leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-3xl">
          {value}
        </strong>
      </FramePanel>

      {hint && (
        <FrameFooter className="px-4 py-2 sm:px-5">
          <p className="text-muted-foreground truncate text-[11px] leading-snug">
            {hint}
          </p>
        </FrameFooter>
      )}
    </Frame>
  );
}
