import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { LogoComponent } from "~/components/shared/logo";
import { siteConfig } from "~/config/site.config";

export default function AuthLayout(props: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-foreground relative flex min-h-svh flex-col overflow-x-clip">
      {/* Centered architectural rail guides */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-1/2 hidden w-full max-w-2xl -translate-x-1/2 border-x border-dashed sm:block"
      />

      {/* Top Bar */}
      <header className="border-border/70 relative z-10 flex h-16 items-center justify-between border-b px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <LogoComponent path="/" className="w-max" />
          <span className="bg-border hidden h-4 w-px sm:inline-block" />
          <span className="text-muted-foreground hidden font-mono text-[10px] tracking-[0.16em] uppercase sm:inline">
            Member Portal
          </span>
        </div>

        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground border-border/80 hover:bg-muted/60 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
        >
          <ArrowLeftIcon className="size-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Main Centered Stage */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-12 outline-none sm:px-8"
      >
        <div className="relative w-full max-w-105">
          {/* Corner crosshairs */}
          <span
            aria-hidden="true"
            className="text-muted-foreground/50 pointer-events-none absolute -top-5 -left-5 hidden font-mono text-xs select-none sm:block"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="text-muted-foreground/50 pointer-events-none absolute -top-5 -right-5 hidden font-mono text-xs select-none sm:block"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="text-muted-foreground/50 pointer-events-none absolute -bottom-5 -left-5 hidden font-mono text-xs select-none sm:block"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="text-muted-foreground/50 pointer-events-none absolute -right-5 -bottom-5 hidden font-mono text-xs select-none sm:block"
          >
            +
          </span>

          {props.children}
        </div>
      </main>

      {/* Bottom Utility Strip */}
      <footer className="border-border/70 text-muted-foreground relative z-10 hidden h-12 items-center justify-between border-t px-5 font-mono text-[10px] tracking-[0.12em] uppercase sm:flex sm:px-8">
        <span>{siteConfig.title}</span>
        <span>Kudenda, Kaduna</span>
      </footer>
    </div>
  );
}
