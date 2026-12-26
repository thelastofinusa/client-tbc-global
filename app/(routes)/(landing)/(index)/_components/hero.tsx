"use client";

import { Image } from "keltra/image/next";
import { ChevronRightIcon } from "lucide-react";
import { motion } from "motion/react";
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
  { num: "04", label: "Build Authentic Faith" },
  { num: "05", label: "Empower Every Generation" },
];

const mottoContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const mottoItemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 360,
      damping: 26,
    },
  },
};

const MottoStrip: React.FC<{ variant: "mobile" | "desktop" }> = ({ variant }) => {
  if (variant === "mobile") {
    const tickerItems = [...motto, ...motto];

    return (
      <div className="border-foreground bg-primary -mx-4 mt-6 overflow-hidden border-y py-2.5 sm:mx-0">
        <motion.div
          className="flex w-max items-center gap-2 pr-2"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 18,
            ease: "linear",
          }}
        >
          {tickerItems.map((item, idx) => (
            <div
              key={`${item.num}-${idx}`}
              className="text-primary-foreground inline-flex shrink-0 items-center gap-2"
            >
              <span className="font-serif text-sm font-extrabold tracking-[-0.02em] whitespace-nowrap">
                {item.label}
              </span>
              <GoFlame className="ml-2 size-4 opacity-80" aria-hidden="true" />
            </div>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="border-line bg-secondary/40 border-y py-6">
      <Container>
        <motion.ol
          variants={mottoContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-4 lg:gap-5"
        >
          {motto.map((item, idx) => {
            const isAccent = idx % 2 === 1;
            const restingRotate = isAccent ? -1 : 1;

            return (
              <motion.li
                key={item.num}
                variants={mottoItemVariants}
                initial={{ rotate: restingRotate }}
                whileHover={{
                  y: -4,
                  rotate: 0,
                  scale: 1.03,
                  transition: { type: "spring", stiffness: 420, damping: 20 },
                }}
                whileTap={{ scale: 0.98 }}
                className={
                  isAccent
                    ? "border-foreground bg-primary text-primary-foreground inline-flex cursor-default items-center gap-3 rounded-xs border px-5 py-2.5 shadow-[4px_4px_0px_0px_var(--color-foreground)]"
                    : "border-foreground bg-card text-foreground inline-flex cursor-default items-center gap-3 rounded-xs border px-5 py-2.5 shadow-[4px_4px_0px_0px_var(--color-foreground)]"
                }
              >
                <span
                  className={
                    isAccent
                      ? "text-primary-foreground/80 font-mono text-xs font-extrabold tracking-[0.14em]"
                      : "text-primary font-mono text-xs font-extrabold tracking-[0.14em]"
                  }
                >
                  {item.num}
                </span>
                <span className="font-serif text-base font-extrabold tracking-[-0.02em] whitespace-nowrap lg:text-lg">
                  {item.label}
                </span>
              </motion.li>
            );
          })}
        </motion.ol>
      </Container>
    </div>
  );
};

export const HomeHeroComponent: React.FC = () => {
  return (
    <section aria-label="Hero" className="relative flex-1 overflow-x-clip">
      {/* Mobile (<sm): editorial broadsheet + metadata rail */}
      <div className="pt-10 sm:hidden sm:py-16 md:py-24">
        <Container>
          <div className="text-center">
            <Eyebrow label="More than just a church" line={false} className="inline-flex" />

            <h1 className="mt-2.5 font-serif text-[clamp(3.5rem,11vw,3.4rem)] leading-[0.94] font-extrabold tracking-[-0.055em]">
              <span className="text-foreground block">A place to belong.</span>
              <span className="text-foreground mt-0.5 block">
                A people <em className="text-accent not-italic">on fire.</em>
              </span>
            </h1>

            <p className="text-muted-foreground mx-auto mt-3.5 max-w-sm text-sm leading-relaxed">
              We are a family committed to knowing Christ and making Him known. Whether you’re new
              to faith or looking for roots, there’s a seat at the table for you.
            </p>
          </div>

          {/* Photo + vertical-feeling compact metadata bar */}
          <div className="border-line bg-secondary mt-5 overflow-hidden rounded-md border">
            <div className="bg-navy relative aspect-video w-full overflow-hidden">
              <Image
                src="/home-01.JPG"
                alt="A Place to Belong. A People on fire."
                className="pointer-events-none absolute inset-0 size-full object-cover object-[50%_28%]"
                fill
                loading="eager"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center gap-2.5">
            <Button
              size="lg"
              variant="red"
              className="flex-1"
              nativeButton={false}
              render={<Link href="/sign-up" />}
            >
              <span>Join the family</span>
              <ChevronRightIcon size={15} />
            </Button>
            <Button
              size="lg"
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
      <div className="hidden py-8 sm:block sm:py-12 md:py-16 lg:pb-24">
        <Container>
          <div className="relative">
            {/* Overlapping display headline */}
            <div className="relative z-20 -mb-10 px-2 text-center sm:mb-0 sm:px-4 md:-mb-16 lg:-mb-20">
              <p className="text-primary inline-flex items-center justify-center gap-2 text-[10px] font-medium tracking-[0.2em] uppercase">
                <GoFlame className="size-3.5 mb-px" aria-hidden="true" />
                <span>More Than Just Church</span>
                <span className="text-muted-foreground hidden sm:inline">·</span>
                <span className="text-muted-foreground hidden sm:inline">{siteConfig.slogan}</span>
              </p>

              <h1 className="mt-2.5 font-serif text-6xl leading-[0.94] font-extrabold tracking-[-0.055em] sm:mt-4 sm:text-7xl sm:leading-[0.87] sm:tracking-[-0.065em] lg:text-[clamp(64px,7.8vw,112px)]">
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
                src="/home-01.JPG"
                alt="A Place to Belong. A People on fire."
                className="pointer-events-none absolute inset-0 size-full object-cover object-[50%_15%]"
                fill
                loading="eager"
              />
              {/* <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/25 to-black/65 sm:via-black/15 sm:to-black/50"
              /> */}
            </Card>

            {/* Floating bottom plate */}
            <Card
              variant="shadow"
              className="bg-card relative z-20 mx-auto mt-3 flex max-w-4xl flex-col items-center justify-between gap-4 rounded-none px-5 py-4 text-center shadow-sm sm:-mt-11 sm:flex-row sm:gap-6 sm:px-7 sm:py-5 sm:text-left sm:backdrop-blur-md"
            >
              <p className="text-muted-foreground max-w-xl text-xs leading-relaxed sm:text-sm">
                A family committed to knowing Christ and making Him known. Whether you’re new to
                faith or looking for roots, there’s a seat at the table for you.
              </p>

              <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2.5 sm:w-auto sm:justify-start">
                <Button variant="red" nativeButton={false} render={<Link href="/sign-up" />}>
                  <span>Join the family</span>
                  <ChevronRightIcon size={15} />
                </Button>
                <Button variant="outline" nativeButton={false} render={<Link href="/projects" />}>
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
