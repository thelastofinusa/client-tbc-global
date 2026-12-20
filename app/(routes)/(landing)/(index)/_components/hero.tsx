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

const motto = ["Love God", "Serve People", "Transform Our Community"];
const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export const HomeHeroComponent: React.FC = () => {
  return (
    <section aria-label="Hero" className="relative flex-1 overflow-x-clip">
      <div className="flex flex-col gap-10 py-10 md:gap-12 md:py-16 lg:py-20">
        <Container>
          {/* Top band: headline + supporting copy/CTAs */}
          <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: easeOutExpo }}
            >
              <Eyebrow lineClass="bg-primary" label="More Than Just Church" />
              <h1 className="mt-5 font-serif text-5xl leading-[0.9] font-extrabold tracking-[-0.065em] sm:text-6xl md:text-7xl lg:text-[clamp(60px,6.4vw,92px)]">
                A Place to Belong.
                <br />A People <em className="text-primary not-italic">on fire.</em>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: easeOutExpo }}
              className="flex flex-col gap-6 lg:pb-1.5"
            >
              <p className="text-muted-foreground max-w-md text-sm leading-[1.7] sm:text-base">
                A family, a community, and a people committed to knowing Christ and making Him
                known. Whether you’re new to faith or looking for roots, there’s a seat at the table
                for you.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  variant="red"
                  nativeButton={false}
                  render={<Link href="/sign-up" />}
                >
                  <span>Join the family</span>
                  <ChevronRightIcon size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link href="/projects" />}
                >
                  <span>See what we’re building</span>
                </Button>
              </div>
            </motion.div>
          </div>
        </Container>
        <Container size="lg">
          {/* Bottom band: wide editorial photo frame */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: easeOutExpo }}
          >
            <Card
              variant="shadow"
              className="relative aspect-4/3 w-full sm:aspect-video lg:aspect-21/9 overflow-hidden"
            >
              <Image
                src="/hero.avif"
                alt="A Place to Belong. A People on fire."
                className="pointer-events-none absolute inset-0 size-full object-cover object-[50%_40%]"
                loading="eager"
                fill
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/15 to-transparent"
              />

              <span className="bg-navy absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase sm:top-5 sm:left-5">
                <GoFlame size={13} className="text-accent" />
                {siteConfig.slogan}
              </span>

              <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-2 text-white sm:inset-x-6 sm:bottom-5 sm:flex-row sm:items-end">
                <p className="font-serif text-lg leading-tight font-bold tracking-[-0.02em] sm:text-xl">
                  Knowing Christ. Making Him known.
                </p>
                <p className="text-[11px] font-medium tracking-widest text-white/80 uppercase">
                  Kudenda, Kaduna · Everyone is welcome
                </p>
              </div>
            </Card>
          </motion.div>
        </Container>
      </div>

      {/* Motto strip */}
      <div className="bg-navy text-white">
        <Container>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-4">
            {motto.map((item, i) => (
              <li
                key={item}
                className="flex items-center gap-6 text-[10px] font-semibold tracking-[0.16em] uppercase"
              >
                {item}
                {i < motto.length - 1 && (
                  <GoFlame size={12} aria-hidden="true" className="text-accent max-sm:hidden" />
                )}
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  );
};
