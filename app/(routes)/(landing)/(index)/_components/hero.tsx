"use client";

import { Image } from "keltra/image/next";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { GoFlame } from "react-icons/go";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { siteConfig } from "~/config/site.config";

const motto = [
  { num: "01", label: "Love God" },
  { num: "02", label: "Serve People" },
  { num: "03", label: "Transform Our Community" },
];

const MottoStrip: React.FC<{ variant: "mobile" | "desktop" }> = ({ variant }) => {
  if (variant === "mobile") {
    return (
      <ol className="border-line bg-muted/40 mt-5 grid grid-cols-3 divide-x divide-line overflow-hidden rounded-sm border text-left">
        {motto.map((item) => (
          <li key={item.num} className="flex flex-col justify-between px-2.5 py-2.5">
            <span className="text-accent text-[8px] font-bold tracking-[0.2em] uppercase">
              {item.num}
            </span>
            <span className="text-foreground mt-1 text-[9px] leading-tight font-semibold tracking-[0.08em] uppercase">
              {item.label}
            </span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="bg-navy border-line border-t text-white">
      <Container>
        <ol className="grid grid-cols-3 divide-x divide-white/15">
          {motto.map((item) => (
            <li
              key={item.num}
              className="flex items-center justify-center gap-3 px-6 py-4 text-[10px] font-semibold tracking-[0.18em] uppercase"
            >
              <span className="text-accent font-mono text-[10px] font-bold tracking-[0.2em]">
                {item.num}
              </span>
              <span className="text-white/95">{item.label}</span>
            </li>
          ))}
        </ol>
      </Container>
    </div>
  );
};

export const HomeHeroComponent: React.FC = () => {
  return (
    <section aria-label="Hero" className="relative flex-1 overflow-x-clip">
      {/* Mobile (<sm): editorial broadsheet + metadata rail */}
      <div className="py-16 md:py-24 sm:hidden">
        <Container>
          <div className="text-center">
            <Eyebrow label="More than just a church" line={false} className="inline-flex" />

            <h1 className="mt-2.5 font-serif text-[clamp(3rem,11vw,3.4rem)] leading-[0.94] font-extrabold tracking-[-0.045em]">
              <span className="text-foreground block">A place to belong.</span>
              <span className="text-foreground mt-0.5 block">
                A people <em className="text-accent not-italic">on fire.</em>
              </span>
            </h1>

            <p className="text-muted-foreground mx-auto mt-3.5 max-w-sm text-sm leading-relaxed">
              A family committed to knowing Christ and making Him known. Whether you’re new to faith
              or looking for roots, there’s a seat at the table for you.
            </p>
          </div>

          {/* Photo + vertical-feeling compact metadata bar */}
          <div className="border-line bg-secondary mt-5 rounded-md overflow-hidden border">
            <div className="bg-navy relative aspect-video w-full overflow-hidden">
              <Image
                src="/hero.avif"
                alt="A Place to Belong. A People on fire."
                className="pointer-events-none absolute inset-0 size-full object-cover object-[50%_28%]"
                fill
                loading="eager"
              />
            </div>

            <div className="border-line flex items-center justify-between border-t px-3.5 py-2.5 text-[9px] font-medium tracking-[0.14em] uppercase">
              <span className="text-foreground inline-flex items-center gap-1.5">
                <GoFlame size={11} className="text-accent" aria-hidden="true" />
                Kudenda, Kaduna
              </span>
              <span className="text-muted-foreground">Sundays</span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center gap-2.5">
            <Button
              variant="red"
              className="flex-1"
              nativeButton={false}
              render={<Link href="/sign-up" />}
            >
              <span>Join the family</span>
              <ChevronRightIcon size={15} />
            </Button>
            <Button
              variant="outline"
              className="w-max"
              nativeButton={false}
              render={<Link href="/projects" />}
            >
              <span>See Projects</span>
            </Button>
          </div>

          <MottoStrip variant="mobile" />
        </Container>
      </div>

      {/* Desktop / Tablet (sm+): overlapping poster & floating bottom plate */}
      <div className="hidden py-8 sm:block sm:py-12 md:py-16">
        <Container>
          <div className="relative">
            {/* Overlapping display headline */}
            <div className="relative z-20 -mb-10 px-2 text-center sm:mb-0 sm:px-4 md:-mb-16 lg:-mb-20">
              <p className="text-primary inline-flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.2em] uppercase">
                <GoFlame size={12} aria-hidden="true" />
                <span>More Than Just Church</span>
                <span className="text-muted-foreground hidden sm:inline">·</span>
                <span className="text-muted-foreground hidden sm:inline">{siteConfig.slogan}</span>
              </p>

              <h1 className="mt-2.5 font-serif text-6xl leading-[0.94] font-extrabold tracking-[-0.055em] sm:mt-3 sm:text-7xl sm:leading-[0.87] sm:tracking-[-0.065em] lg:text-[clamp(64px,7.8vw,112px)]">
                <span className="text-foreground block">A place to belong.</span>
                <span className="mt-1 block text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)] [-webkit-text-stroke:1.5px_#000] [paint-order:stroke_fill] sm:mt-0 sm:drop-shadow-[0_6px_28px_rgba(0,0,0,0.72)] sm:[-webkit-text-stroke:2px_#000] lg:[-webkit-text-stroke:2.5px_#000]">
                  A people <em className="text-accent not-italic">on fire.</em>
                </span>
              </h1>
            </div>

            {/* Framed editorial photograph */}
            <Card
              variant="border"
              className="border-line bg-secondary relative aspect-[4/3] w-full overflow-hidden sm:aspect-[21/10] lg:aspect-[21/9]"
            >
              <Image
                src="/hero.avif"
                alt="A Place to Belong. A People on fire."
                className="pointer-events-none absolute inset-0 size-full object-cover object-[50%_35%]"
                fill
                loading="eager"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/25 to-black/65 sm:via-black/15 sm:to-black/50"
              />

              <span className="bg-navy/90 border-line absolute top-4 left-4 hidden items-center gap-2 border px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-white uppercase sm:inline-flex">
                <GoFlame size={12} className="text-accent" aria-hidden="true" />
                Kudenda, Kaduna · Sundays
              </span>
            </Card>

            {/* Floating bottom plate */}
            <Card
              variant="shadow"
              className="bg-card rounded-none relative z-20 mx-auto mt-3 flex max-w-4xl flex-col items-center justify-between gap-4 px-5 py-4 text-center shadow-sm sm:-mt-11 sm:flex-row sm:gap-6 sm:px-7 sm:py-5 sm:text-left sm:backdrop-blur-md"
            >
              <p className="text-muted-foreground max-w-xl text-xs leading-relaxed sm:text-sm">
                A family committed to knowing Christ and making Him known. Whether you’re new to
                faith or looking for roots, there’s a seat at the table for you.
              </p>

              <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2.5 sm:w-auto sm:justify-start">
                <Button
                  size="lg"
                  variant="red"
                  nativeButton={false}
                  render={<Link href="/sign-up" />}
                >
                  <span>Join the family</span>
                  <ChevronRightIcon size={15} />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/projects" />}
                >
                  <span>See projects</span>
                </Button>
              </div>
            </Card>
          </div>
        </Container>
      </div>

      {/* Desktop motto strip */}
      <div className="hidden sm:block">
        <MottoStrip variant="desktop" />
      </div>
    </section>
  );
};
