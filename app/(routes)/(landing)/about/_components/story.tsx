import React from "react";
import { GoFlame } from "react-icons/go";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { siteConfig } from "~/config/site.config";

export const AboutStoryComponent = () => {
  return (
    <section aria-label="Our story" className="w-full">
      <Container className="py-14 md:py-24">
        <div className="border-line grid grid-cols-1 gap-8 border-b pb-10 md:grid-cols-12 md:items-start md:gap-12 md:pb-14">
          <div className="md:col-span-5 md:sticky md:top-24">
            <Eyebrow label="A church with its doors open" lineClass="bg-primary" />
            <h2 className="mt-5 font-serif text-4xl leading-[0.98] font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl">
              Faith is something
              <br />
              we <em className="text-primary not-italic">live together.</em>
            </h2>
          </div>

          <div className="text-muted-foreground flex flex-col gap-5 text-sm leading-[1.85] sm:text-base md:col-span-7 md:border-l md:border-line md:pl-10">
            <p className="first-letter:text-foreground first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-5xl first-letter:leading-[0.85] first-letter:font-extrabold">
              {siteConfig.title} is a local church in Kudenda, Kaduna. We gather to worship, learn,
              and make room for people at every stage of life. We want everyone who walks through
              our doors to feel seen, welcomed, and encouraged to take their next step.
            </p>
            <p>
              Our community is built on real relationships: checking in on a neighbour, making space
              for young people to lead, and turning compassion into practical care. You don’t need
              to have it all figured out to belong here.
            </p>
          </div>
        </div>

        <Card
          variant="dark"
          className="mt-8 flex-col items-start gap-5 border-0 px-6 py-6 sm:flex-row sm:items-center sm:gap-6 md:mt-10 md:px-8 md:py-7"
        >
          <div className="flex flex-1 items-center gap-4">
            <span className="bg-accent/15 text-accent grid size-11 shrink-0 place-items-center rounded-[var(--radius)]">
              <GoFlame size={20} aria-hidden="true" />
            </span>
            <strong className="font-serif text-xl leading-[1.1] font-extrabold tracking-[-0.04em] md:text-2xl">
              Bring your questions. Bring your whole self.
            </strong>
          </div>

          <span className="text-secondary/80 shrink-0 text-xs font-semibold tracking-[0.12em] uppercase sm:text-sm sm:tracking-normal sm:normal-case">
            There’s room to grow here.
          </span>
        </Card>
      </Container>
    </section>
  );
};
