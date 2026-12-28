/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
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
  variant?: "default" | "shadow";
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

            <h1 className="max-w-lg font-serif text-[clamp(36px,10.5vw,64px)] leading-[0.94] font-extrabold tracking-[-0.045em] sm:tracking-[-0.06em]">
              {title}
            </h1>

            <div className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              {aside ? (
                <div className="min-w-0 flex-1">{aside}</div>
              ) : (
                <div className="w-full max-w-xl space-y-4">
                  {description && (
                    <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                      {description}
                    </p>
                  )}

                  {metaCard && (
                    <Frame className="rounded-2xl">
                      <FramePanel className="flex flex-col gap-4 rounded-[20px] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-6">
                        <div className="min-w-0 space-y-2.5">
                          <MetaRow items={metaCard.items} />
                          {metaCard.secondaryItems &&
                            metaCard.secondaryItems.length > 0 && (
                              <MetaRow items={metaCard.secondaryItems} />
                            )}
                        </div>

                        {metaCard.action && (
                          <Button
                            variant={metaCard.action.variant ?? "default"}
                            size="lg"
                            nativeButton={false}
                            render={<Link href={metaCard.action.href} />}
                            className="shrink-0"
                          >
                            {metaCard.action.icon}
                            <span>{metaCard.action.label}</span>
                          </Button>
                        )}
                      </FramePanel>
                    </Frame>
                  )}
                </div>
              )}

              {!aside && hasActions && (
                <div className="flex shrink-0 flex-row items-center gap-2.5">
                  {primaryAction && (
                    <Button
                      variant={primaryAction.variant ?? "default"}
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
            <Frame stacked className="rounded-2xl">
              <FramePanel className="relative aspect-4/3 w-full overflow-hidden rounded-[20px] p-0 sm:aspect-21/10">
                <Image
                  src={footer.src}
                  alt={footer.alt}
                  className={
                    footer.imageClassName ??
                    "pointer-events-none absolute inset-0 size-full object-cover object-[center_62%] max-md:object-[57%_center]"
                  }
                  fill
                  loading="eager"
                />
              </FramePanel>

              {(footer.badge || footer.title || footer.caption) && (
                <FrameFooter className="flex-col items-start justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="flex flex-wrap items-center gap-3">
                    {footer.badge && (
                      <span className="border-border bg-muted text-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                        {footer.badge}
                      </span>
                    )}
                    {footer.title && (
                      <p className="text-foreground font-serif text-lg leading-tight font-bold tracking-[-0.02em] sm:text-xl">
                        {footer.title}
                      </p>
                    )}
                  </div>

                  {footer.caption && (
                    <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                      {footer.caption}
                    </p>
                  )}
                </FrameFooter>
              )}
            </Frame>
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
    <section
      className="relative overflow-hidden"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="py-14 md:py-20">
        <Container>
          <div className="border-border flex flex-col gap-5 sm:gap-6 sm:pb-10">
            <Skeleton className="h-4 w-28 rounded-md" />

            <div className="max-w-xl space-y-2.5">
              <Skeleton className="h-12 w-full rounded-[20px] sm:h-16" />
              <Skeleton className="h-12 w-4/5 rounded-[20px] sm:h-16" />
            </div>

            <div className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              {hasAside ? (
                <div className="min-w-0 flex-1">
                  <Frame className="rounded-2xl">
                    <FramePanel className="rounded-[20px] p-5">
                      <Skeleton className="h-16 w-full rounded-md" />
                    </FramePanel>
                  </Frame>
                </div>
              ) : (
                <div className="max-w-xl min-w-0 flex-1 space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full rounded-md" />
                    <Skeleton className="h-4 w-11/12 rounded-md" />
                  </div>
                  {hasMetaCard && (
                    <Frame className="rounded-2xl">
                      <FramePanel className="flex flex-col gap-4 rounded-[20px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div className="space-y-2.5">
                          <Skeleton className="h-4 w-44 rounded-md" />
                          <Skeleton className="h-4 w-60 rounded-md" />
                        </div>
                        <Skeleton className="h-11 w-28 shrink-0 rounded-[20px]" />
                      </FramePanel>
                    </Frame>
                  )}
                </div>
              )}

              {!hasAside && hasActions && (
                <div className="flex shrink-0 flex-row items-center gap-2.5">
                  <Skeleton className="h-11 w-40 rounded-[20px]" />
                  <Skeleton className="h-11 w-36 rounded-[20px]" />
                </div>
              )}
            </div>
          </div>
        </Container>

        {hasFooter && (
          <Container size="lg" className="mt-6 sm:mt-8">
            <Frame stacked className="rounded-2xl">
              <FramePanel className="aspect-4/3 w-full overflow-hidden rounded-[20px] p-0 sm:aspect-21/10">
                <Skeleton className="size-full rounded-none" />
              </FramePanel>
              <FrameFooter className="flex-col items-start justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <Skeleton className="h-6 w-56 rounded-md" />
                <Skeleton className="h-4 w-28 rounded-md" />
              </FrameFooter>
            </Frame>
          </Container>
        )}
      </div>
    </section>
  );
};
