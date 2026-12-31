import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "../shadcn/button";
import { BackButton } from "./back-button";
import { Container } from "./container";
import { Eyebrow } from "./eyebrow";

export const NotFoundComp: React.FC<{
  title?: string;
  description?: string;
  eyebrow?: string;
  number?: number;
  fullHeight?: boolean;
}> = ({ fullHeight = true, ...props }) => {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={cn(
        "flex flex-col justify-between outline-none",
        fullHeight && "min-h-dvh",
      )}
    >
      <section className="my-auto py-16 md:py-24">
        <Container>
          <div className="mx-auto max-w-2xl">
            <Eyebrow
              label={props.eyebrow ?? "Error 404"}
              className="text-primary"
            />

            <p className="text-muted-foreground/20 mt-3 text-7xl font-extrabold tracking-[-0.06em] select-none sm:text-8xl md:text-9xl">
              {props.number ?? "404"}
            </p>

            <h1 className="-mt-4 font-serif text-3xl font-extrabold tracking-[-0.04em] sm:-mt-6 sm:text-5xl">
              {props.title ?? "We couldn't find that page."}
            </h1>

            <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
              {props.description ??
                "The link may have moved, expired, or been mistyped. You can head back where you came from or check our gathering times in Kudenda, Kaduna."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <BackButton fallbackHref="/" label="Take Me Back" />

              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link href="/services" />}
              >
                <span>Service &amp; Visit Times</span>
                <ArrowUpRightIcon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};
