import Link from "next/link";
import { LogoComponent } from "~/components/shared/logo";
import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";

export default function AuthLayout(props: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-foreground relative flex min-h-svh flex-col justify-between overflow-x-clip px-5 py-6 sm:px-10 sm:py-8">
      {/* Top strip */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between">
        <LogoComponent path="/" className="w-max text-[15px]" imgSize={32} />

        <nav className="flex items-center gap-4 text-xs">
          <span className="text-muted-foreground hidden sm:inline">Member Portal</span>
          <span className="bg-border hidden h-3 w-px sm:inline-block" />
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
            Back to Home
          </Link>
        </nav>
      </header>

      {/* Stacked sheet stage */}
      <main className="relative z-10 mx-auto my-10 flex w-full max-w-[420px] flex-1 items-center justify-center">
        <div className="relative w-full">
          {/* Offset backing sheet */}
          <div
            aria-hidden="true"
            className="border-line/70 bg-muted/40 pointer-events-none absolute inset-0 translate-x-2 translate-y-2 rounded-3xl border"
          />

          {/* Primary sheet */}
          <div className="border-line bg-background relative rounded-3xl border px-6 py-8 sm:px-9 sm:py-10">
            {/* Top tab marker */}
            <div className="mb-6 flex items-center justify-between">
              <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                {getInitials(siteConfig.title)} · {siteConfig.slogan}
              </span>
              <span className="text-muted-foreground font-mono text-[10px]">01</span>
            </div>

            {props.children}
          </div>
        </div>
      </main>
    </div>
  );
}
