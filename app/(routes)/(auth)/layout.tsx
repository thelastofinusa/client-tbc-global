import Link from "next/link";
import { LogoComponent } from "~/components/shared/logo";

export default function AuthLayout(props: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-foreground relative flex min-h-svh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* Subtle architectural hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,color-mix(in_oklab,var(--color-primary)_7%,transparent),transparent_48%)]"
      />

      {/* Editorial left rail (desktop) */}
      <aside className="border-line relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:flex xl:p-14">
        <div className="relative z-10 flex items-center justify-between">
          <LogoComponent path="/" className="w-max text-[15px]" imgSize={36} />
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.18em] uppercase">
            Member Portal
          </span>
        </div>

        <div className="relative z-10 max-w-sm space-y-4">
          <div className="bg-primary h-px w-10" />
          <p className="font-serif text-3xl leading-[1.12] font-extrabold tracking-[-0.04em]">
            Gather, check in, and stay rooted with the family.
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            One account for your profile, member updates, and ongoing fellowship.
          </p>
        </div>

        <div className="border-line text-muted-foreground relative z-10 flex items-center justify-between border-t pt-5 text-xs">
          <span>The Burning Church Global Ministries</span>
          <Link
            href="/"
            className="hover:text-foreground underline-offset-4 hover:underline"
          >
            Return home
          </Link>
        </div>

        {/* Oversized serif watermark anchored to the rail */}
        <div
          aria-hidden="true"
          className="text-border/35 pointer-events-none absolute -right-14 -bottom-24 font-serif text-[26rem] leading-none font-extrabold tracking-tighter select-none"
        >
          T
        </div>
      </aside>

      {/* Form stage */}
      <div className="relative z-10 flex min-h-svh flex-col lg:min-h-0">
        {/* Mobile/tablet header */}
        <header className="border-line/70 flex items-center justify-between border-b px-6 py-5 sm:px-10 lg:hidden">
          <LogoComponent path="/" className="w-max text-[15px]" imgSize={34} />
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline"
          >
            Home
          </Link>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-16">
          <div className="w-full max-w-[390px]">{props.children}</div>
        </main>

        <footer className="text-muted-foreground flex items-center justify-between px-6 py-5 text-xs sm:px-10 lg:hidden">
          <span>The Burning Church Global Ministries</span>
          <span>Member Portal</span>
        </footer>
      </div>
    </div>
  );
}
