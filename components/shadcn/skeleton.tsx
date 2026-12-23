import { cn } from "cn";

function Skeleton({
  className,
  noPulse,
  ...props
}: React.ComponentProps<"div"> & { noPulse?: boolean }) {
  return (
    <div
      data-slot="skeleton"
      className={cn("rounded-md bg-muted", noPulse ? "animate-none" : "animate-pulse", className)}
      {...props}
    />
  );
}

export { Skeleton };
