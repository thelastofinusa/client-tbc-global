import { LogoComponent } from "~/components/shared/logo";

export default function AuthLayout(props: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-foreground relative flex min-h-svh flex-col overflow-hidden">
      {/* Subtle oversized serif watermark in the background (no image, no heavy color) */}
      <div
        aria-hidden="true"
        className="text-border/40 pointer-events-none absolute -right-12 -bottom-24 select-none font-serif text-[28rem] leading-none font-extrabold tracking-tighter"
      >
        T
      </div>

      {/* Minimal corner branding */}
      <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
        <LogoComponent path="/" className="w-max text-[15px]" imgSize={36} />
      </header>

      {/* Dead-center unboxed form with maximum breathing room */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[380px]">{props.children}</div>
      </main>

      {/* Quiet bottom-left copyright */}
      <footer className="text-muted-foreground relative z-10 flex items-center justify-between px-6 py-5 text-xs sm:px-10">
        <span>The Burning Church Global Ministries</span>
        <span className="hidden sm:inline">Member Portal</span>
      </footer>
    </div>
  );
}
