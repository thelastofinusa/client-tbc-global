import { Image } from "keltra/image/next";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Button } from "~/components/shadcn/button";
import { Card, CardContent, CardHeader } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const BeliefsHeroComponent = () => {
  return (
    <section aria-label="Beliefs" className="bg-secondary relative flex-1 overflow-x-clip">
      <div className="py-16 md:py-24">
        {/* Editorial header with hairline rule */}
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow lineClass="bg-primary" label="Who we are" />
              <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
                More Than A Gathering.
                <br />A Generation <span className="text-primary">Becoming.</span>
              </h2>
            </div>

            <Button
              variant="dark"
              size="lg"
              nativeButton={false}
              render={<Link href="/about" />}
              className="w-fit shrink-0"
            >
              <span>See the rest of our story</span>
              <ChevronRightIcon />
            </Button>
          </div>
        </Container>

        {/* Full-width table photograph + docked caption strip */}
        <Container size="lg" className="mt-8 md:mt-10">
          <div className="bg-card border-line overflow-hidden border">
            <div className="relative aspect-16/9 max-h-130 w-full overflow-hidden">
              <Image
                src="/belief.avif"
                alt="Friends celebrating together at a long table"
                fill
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent"
              />
            </div>

            <div className="border-line flex flex-col justify-between gap-4 border-t px-6 py-4 sm:flex-row sm:items-center sm:px-8">
              <p className="text-muted-foreground max-w-2xl text-sm leading-[1.7] sm:text-[15px]">
                We are The Burning Church Global, a Christ centred family raising a generation
                rooted in the Word, formed in Christ, and set ablaze to reflect Him everywhere.
              </p>
              <span className="text-foreground flex shrink-0 items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase">
                <RiMapPinRangeLine size={14} className="text-primary" aria-hidden="true" />
                Kudenda, Kaduna
              </span>
            </div>
          </div>
        </Container>

        {/* Mission & Vision ledger */}
        <Container className="mt-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card variant="border" className="justify-between p-0">
              <CardHeader className="px-6 pt-7 sm:px-8 sm:pt-8">
                <Eyebrow label="01 · Mission" className="text-primary" lineClass="bg-border" />
              </CardHeader>

              <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
                <p className="font-serif text-2xl leading-[1.12] font-extrabold tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                  Love God. Serve people.
                  <br />
                  Transform our community.
                </p>
                <p className="text-muted-foreground mt-4 max-w-md text-sm leading-[1.7]">
                  Grounded in everyday obedience—showing up for neighbors, families, and the city
                  around us.
                </p>
              </CardContent>
            </Card>

            <Card variant="red" className="justify-between border-0 p-0">
              <CardHeader className="px-6 pt-7 sm:px-8 sm:pt-8">
                <Eyebrow
                  label="02 · Vision"
                  className="text-accent"
                  lineClass="bg-primary-foreground/30"
                />
              </CardHeader>

              <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
                <p className="font-serif text-2xl leading-[1.12] font-extrabold tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                  To raise a generation
                  <br />
                  burning with purpose.
                </p>
                <p className="mt-4 max-w-md text-sm leading-[1.7] text-white/85">
                  Discipleship that outlasts Sunday—shaping conviction, character, and leadership.
                </p>
              </CardContent>
            </Card>
          </div>
        </Container>
      </div>
    </section>
  );
};
