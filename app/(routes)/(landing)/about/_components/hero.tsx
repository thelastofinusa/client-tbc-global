import { Image } from "keltra/image/next";
import Link from "next/link";
import { Container } from "~/components/shared/container";

export const AboutHeroComponent = () => {
  return (
    <section
      aria-label="About hero"
      className="relative w-full overflow-hidden py-8 sm:py-12 md:py-16"
    >
      <Container>
        <div className="relative">
          {/* Masthead: stacked cleanly on mobile, overlapping on sm+ */}
          <div className="relative z-20 mb-5 px-1 text-left sm:mb-0 sm:px-4 sm:text-center md:-mb-16">
            <h1 className="mt-3 font-serif text-4xl leading-[0.94] font-extrabold tracking-[-0.055em] sm:mt-4 sm:text-7xl sm:leading-[0.88] sm:tracking-[-0.06em] lg:text-8xl">
              <span className="text-foreground block">Our roots run deep.</span>
              <span className="text-foreground mt-1 block sm:mt-0 sm:text-white sm:drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:[-webkit-text-stroke:2px_#000] sm:[paint-order:stroke_fill] lg:sm:[-webkit-text-stroke:2.5px_#000]">
                Our future is <span className="text-primary sm:text-accent">on fire.</span>
              </span>
            </h1>
          </div>

          {/* Inset framed photograph */}
          <div className="border-border relative aspect-video w-full overflow-hidden rounded-sm border sm:aspect-21/10">
            <Image
              src="/about.avif"
              alt="Faith that moves forward."
              className="pointer-events-none absolute inset-0 size-full object-cover object-[center_42%] max-md:object-[57%_center]"
              fill
              loading="eager"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent sm:from-black/55 sm:via-black/25 sm:to-black/60"
            />
          </div>

          {/* Bottom plate: docked below on mobile, floating on sm+ */}
          <div className="border-border bg-background/90 relative z-20 mx-auto mt-3 flex max-w-3xl flex-col items-start justify-between gap-3 border px-4 py-4 text-left shadow-sm sm:-mt-10 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:backdrop-blur-md">
            <p className="text-muted-foreground max-w-md text-xs leading-relaxed sm:text-sm">
              The Burning Church began with a simple belief: the love we experience in church should
              be the love we carry into the world.
            </p>
            <Link
              href="/services"
              className="text-primary border-primary shrink-0 border-b pb-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase transition-opacity hover:opacity-80"
            >
              Visit us →
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
};
