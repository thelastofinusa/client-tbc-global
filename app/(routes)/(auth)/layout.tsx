import Link from "next/link";
import { Card } from "~/components/shadcn/card";
import { LogoComponent } from "~/components/shared/logo";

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

      {/* Neo-brutalist card stage (replaces the offset backing sheet) */}
      <main className="relative z-10 mx-auto my-10 flex w-full max-w-105 flex-1 items-center justify-center">
        <Card variant="shadow" className="relative w-full px-6 py-8 sm:px-9 sm:py-10">
          {props.children}
        </Card>
      </main>
    </div>
  );
}
