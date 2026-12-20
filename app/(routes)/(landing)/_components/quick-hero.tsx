import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export type QuickHeroAction = {
  label: string;
  href: Route;
  variant?: React.ComponentProps<typeof Button>["variant"];
  icon?: React.ReactNode;
};

export type QuickHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  primaryAction?: QuickHeroAction;
  secondaryAction?: QuickHeroAction;
  aside?: React.ReactNode;
  others?: React.ReactNode;
  footer?: React.ReactNode;
};

export const QuickHero = ({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  aside,
  others,
  footer,
}: QuickHeroProps) => {
  return (
    <section className="relative overflow-hidden">
      <div className="py-16 md:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            {/* Main headline */}
            <div className="lg:col-span-7">
              <Eyebrow label={eyebrow} />
              <h1 className="mt-6 max-w-xl font-serif text-[clamp(44px,7.2vw,76px)] leading-[0.88] font-extrabold tracking-[-0.065em]">
                {title}
              </h1>
            </div>

            {/* Right editorial rail: description + actions (or custom aside) */}
            <div className="flex flex-col gap-4 border-t pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              {aside ? (
                aside
              ) : (
                <>
                  {description && <p className="max-w-md text-sm leading-[1.8]">{description}</p>}

                  {others}

                  {(primaryAction || secondaryAction) && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {primaryAction && (
                        <Button
                          variant={primaryAction.variant ?? "red"}
                          size="lg"
                          nativeButton={false}
                          render={<Link href={primaryAction.href} />}
                        >
                          <span>{primaryAction.label}</span>
                          {primaryAction.icon}
                        </Button>
                      )}

                      {secondaryAction && (
                        <Button
                          variant={secondaryAction.variant}
                          size="lg"
                          nativeButton={false}
                          render={<Link href={secondaryAction.href} />}
                        >
                          <span>{secondaryAction.label}</span>
                          {secondaryAction.icon}
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </Container>

        <Container size="lg" className="mt-10 md:mt-14">
          {footer && <div>{footer}</div>}
        </Container>
      </div>
    </section>
  );
};
