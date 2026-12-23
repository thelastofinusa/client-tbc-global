/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export type QuickHeroAction = {
  label: string;
  href: Route;
  variant?: React.ComponentProps<typeof Button>["variant"];
  icon?: React.ReactNode;
};

export type QuickHeroMetaItem = {
  icon: React.ReactNode;
  label: React.ReactNode;
  emphasis?: boolean;
};

export type QuickHeroMetaCard = {
  variant?: React.ComponentProps<typeof Card>["variant"];
  items: QuickHeroMetaItem[];
  secondaryItems?: QuickHeroMetaItem[];
  action?: QuickHeroAction;
};

export type QuickHeroFooterMedia = {
  src: string;
  alt: string;
  badge?: React.ReactNode;
  title?: string;
  caption?: string;
  imageClassName?: string;
  variant?: React.ComponentProps<typeof Card>["variant"];
};

export type QuickHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  primaryAction?: QuickHeroAction;
  secondaryAction?: QuickHeroAction;
  aside?: React.ReactNode;
  metaCard?: QuickHeroMetaCard;
  footer?: QuickHeroFooterMedia;
};

function MetaRow({ items }: { items: QuickHeroMetaItem[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium sm:text-sm">
      {items.map((item, idx) => (
        <span
          key={idx}
          className={
            item.emphasis
              ? "text-foreground inline-flex items-center gap-1.5 font-semibold"
              : "text-muted-foreground inline-flex items-center gap-1.5"
          }
        >
          <span className="text-primary shrink-0">{item.icon}</span>
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}

export const QuickHero = ({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  aside,
  metaCard,
  footer,
}: QuickHeroProps) => {
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <section className="relative overflow-hidden">
      <div className="py-14 md:py-20">
        <Container>
          <div className="border-line flex flex-col gap-5 sm:gap-6 sm:pb-10">
            <Eyebrow label={eyebrow} />

            <h1 className="font-serif max-w-xl text-[clamp(36px,10.5vw,76px)] leading-[0.94] font-extrabold tracking-[-0.045em] sm:tracking-[-0.06em]">
              {title}
            </h1>

            <div className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              {aside ? (
                <div className="min-w-0 flex-1">{aside}</div>
              ) : (
                <div className="min-w-0 max-w-xl space-y-4">
                  {description && (
                    <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                      {description}
                    </p>
                  )}

                  {metaCard && (
                    <Card
                      variant={metaCard.variant ?? "shadow"}
                      className="flex w-full flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6"
                    >
                      <div className="min-w-0 space-y-2.5">
                        <MetaRow items={metaCard.items} />
                        {metaCard.secondaryItems && metaCard.secondaryItems.length > 0 && (
                          <MetaRow items={metaCard.secondaryItems} />
                        )}
                      </div>

                      {metaCard.action && (
                        <Button
                          variant={metaCard.action.variant ?? "red"}
                          size="lg"
                          nativeButton={false}
                          render={<Link href={metaCard.action.href} />}
                          className="shrink-0"
                        >
                          {metaCard.action.icon}
                          <span>{metaCard.action.label}</span>
                        </Button>
                      )}
                    </Card>
                  )}
                </div>
              )}

              {!aside && hasActions && (
                <div className="flex shrink-0 flex-row items-center gap-2.5">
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
            <Card
              variant={footer.variant ?? "shadow"}
              className="relative aspect-[4/3] w-full overflow-hidden p-0 sm:aspect-[21/10]"
            >
              <Image
                src={footer.src}
                alt={footer.alt}
                className={
                  footer.imageClassName ??
                  "pointer-events-none absolute inset-0 size-full object-cover object-[center_42%] max-md:object-[57%_center]"
                }
                fill
                loading="eager"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/15 to-transparent"
              />

              {footer.badge && (
                <span className="bg-navy absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase sm:top-5 sm:left-5">
                  {footer.badge}
                </span>
              )}

              {(footer.title || footer.caption) && (
                <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-1 text-white sm:inset-x-6 sm:bottom-5 sm:flex-row sm:items-end">
                  {footer.title && (
                    <p className="font-serif text-lg leading-tight font-bold tracking-[-0.02em] sm:text-xl">
                      {footer.title}
                    </p>
                  )}
                  {footer.caption && (
                    <p className="text-[11px] tracking-[0.14em] text-white/80 uppercase">
                      {footer.caption}
                    </p>
                  )}
                </div>
              )}
            </Card>
          </Container>
        )}
      </div>
    </section>
  );
};

export type QuickHeroSkeletonProps = {
  hasActions?: boolean;
  hasAside?: boolean;
  hasMetaCard?: boolean;
  hasFooter?: boolean;
};

export const QuickHeroSkeleton = ({
  hasActions = true,
  hasAside = false,
  hasMetaCard = false,
  hasFooter = false,
}: QuickHeroSkeletonProps) => {
  return (
    <section className="relative overflow-hidden" aria-busy="true" aria-label="Loading">
      <div className="py-14 md:py-20">
        <Container>
          <div className="border-line flex flex-col gap-5 sm:gap-6 sm:pb-10">
            <Skeleton className="bg-secondary border-border/10 h-4 w-28 rounded-md border" />

            <div className="max-w-xl space-y-2.5">
              <Skeleton className="bg-secondary border-border/10 h-12 w-full rounded-lg border sm:h-16" />
              <Skeleton className="bg-secondary border-border/10 h-12 w-4/5 rounded-lg border sm:h-16" />
            </div>

            <div className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              {hasAside ? (
                <div className="min-w-0 flex-1">
                  <Skeleton className="bg-secondary border-border/10 h-24 w-full rounded-2xl border" />
                </div>
              ) : (
                <div className="min-w-0 max-w-xl flex-1 space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="bg-secondary border-border/10 h-4 w-full rounded-md border" />
                    <Skeleton className="bg-secondary border-border/10 h-4 w-11/12 rounded-md border" />
                  </div>
                  {hasMetaCard && (
                    <Skeleton className="bg-secondary border-border/10 h-20 w-full rounded-2xl border" />
                  )}
                </div>
              )}

              {!hasAside && hasActions && (
                <div className="flex shrink-0 flex-row items-center gap-2.5">
                  <Skeleton className="bg-secondary border-border/10 h-11 w-40 rounded-lg border" />
                  <Skeleton className="bg-secondary border-border/10 h-11 w-36 rounded-lg border" />
                </div>
              )}
            </div>
          </div>
        </Container>

        {hasFooter && (
          <Container size="lg" className="mt-6 sm:mt-8">
            <Skeleton className="bg-secondary border-border/10 aspect-[4/3] w-full rounded-2xl border sm:aspect-[21/10]" />
          </Container>
        )}
      </div>
    </section>
  );
};
