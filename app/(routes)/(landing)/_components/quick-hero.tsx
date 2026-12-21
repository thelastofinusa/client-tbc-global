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
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <section className="relative overflow-hidden">
      <div className="py-14 md:py-20">
        <Container>
          <div className="border-line flex flex-col gap-5 sm:gap-6 sm:pb-10">
            <Eyebrow label={eyebrow} />

            <h1 className="font-serif max-w-xl text-[clamp(36px,10.5vw,84px)] leading-[0.94] font-extrabold tracking-[-0.045em] sm:tracking-[-0.06em]">
              {title}
            </h1>

            <div className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              {aside ? (
                <div className="min-w-0 flex-1">{aside}</div>
              ) : (
                <div className="min-w-0 max-w-2xl space-y-4">
                  {description && (
                    <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                      {description}
                    </p>
                  )}
                  {others}
                </div>
              )}

              {!aside && hasActions && (
                <div className="flex shrink-0 gap-2.5 flex-row items-center">
                  {primaryAction && (
                    <Button
                      variant={primaryAction.variant ?? "red"}
                      size="lg"
                      nativeButton={false}
                      render={<Link href={primaryAction.href} />}
                      className="flex-1 justify-center sm:flex-auto"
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
                      className="w-max justify-center"
                    >
                      <span>{secondaryAction.label}</span>
                      {secondaryAction.icon}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </Container>

        {footer && (
          <Container size="lg" className="mt-6 sm:mt-8">
            {footer}
          </Container>
        )}
      </div>
    </section>
  );
};
