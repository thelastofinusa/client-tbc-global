/** biome-ignore-all lint/a11y/useAnchorContent: <explanation> */
import { ArrowUpRightIcon, FlameIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

type Expression = {
  _id: string;
  slug: string;
  title: string;
  tagline: string;
  schedule?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
};

const expressions: Expression[] = [
  {
    _id: "01",
    slug: "school-of-destiny",
    title: "School of Destiny",
    tagline: "A discipleship and leadership development platform raising people for purpose.",
  },
  {
    _id: "02",
    slug: "school-invasion-programme",
    title: "School Invasion Programme",
    tagline: "Taking the gospel, prayer and godly values into schools and campuses.",
  },
  {
    _id: "03",
    slug: "ityac",
    title: "ITYAC",
    tagline: "A yearly gathering designed for spiritual awakening, alignment and advancement.",
    schedule: "Yearly",
  },
  {
    _id: "04",
    slug: "sound-and-beyond-worship-meeting",
    title: "Sound and Beyond Worship Meeting",
    tagline: "A worship expression creating an atmosphere for spiritual encounters.",
  },
  {
    _id: "05",
    slug: "3-nights-of-mercy",
    title: "3 Nights of Mercy",
    tagline:
      "A monthly gathering dedicated to prayer, the ministry of the word, and encounters with God’s mercy.",
    schedule: "Monthly",
  },
  {
    _id: "06",
    slug: "campus-fellowship-minna",
    title: "Campus Fellowship - Minna",
    tagline:
      "A campus-based expression reaching students with the gospel, building spiritual communities and raising a generation aligned with Christ.",
  },
  {
    _id: "07",
    slug: "weekly-services",
    title: "Weekly Services",
    tagline: "Our regular corporate gathering for worship, the Word, prayer and fellowship.",
    schedule: "Weekly",
  },
];

export const Expressions = async () => {
  return (
    <section id="expressions" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        {/* Editorial section header */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-12">
          <div className="max-w-md">
            <Eyebrow label="Expressions" className="text-primary" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Where the culture of the house is lived
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:pb-1">
            <p className="text-muted-foreground text-sm leading-[1.75] sm:text-base">
              An expression is a gathering or outreach where we live out our church culture
              together—rooted in Christ, the Word, prayer, and fellowship. Showing up isn’t about
              obligation; it’s about valuing and prioritizing your spiritual family.
            </p>
          </div>
        </div>

        {expressions.length === 0 ? (
          <div className="border-line bg-card mt-10 flex flex-col items-start gap-4 rounded-sm border border-dashed p-8">
            <span className="bg-muted text-primary grid size-11 place-items-center rounded-sm">
              <FlameIcon size={20} />
            </span>
            <h3 className="font-serif text-xl font-extrabold tracking-[-0.03em]">
              Our expressions are being announced
            </h3>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              Each one is a gathering where the house’s culture is lived out. Join us this week and
              be the first to hear when they open.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="red" nativeButton={false} render={<a href="#services" />}>
                <span>See the weekly schedule</span>
              </Button>
              <Button
                variant="brand-outline"
                nativeButton={false}
                render={<Link href="/sign-up" />}
              >
                <span>Join the family</span>
              </Button>
            </div>
          </div>
        ) : (
          <ol className="border-line bg-border mt-10 grid gap-px overflow-hidden rounded-sm border sm:grid-cols-2 lg:grid-cols-3">
            {expressions.map((item, index) => {
              const isWeekly = item.slug === "weekly-services";

              return (
                <li
                  key={item._id}
                  className={
                    isWeekly
                      ? "bg-navy group relative flex flex-col justify-between p-6 text-white sm:col-span-2 lg:col-span-3 lg:flex-row lg:items-end lg:gap-10 lg:p-8"
                      : "bg-card group relative flex flex-col justify-between p-6 transition-colors"
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={
                          isWeekly
                            ? "text-accent font-mono text-xs font-bold tracking-[0.2em]"
                            : "text-primary font-mono text-xs font-bold tracking-[0.2em]"
                        }
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {item.schedule && (
                        <span
                          className={
                            isWeekly
                              ? "border-white/20 bg-white/10 rounded-sm border px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] text-white uppercase"
                              : "border-line bg-background text-muted-foreground rounded-sm border px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] uppercase"
                          }
                        >
                          {item.schedule}
                        </span>
                      )}
                    </div>

                    <h3
                      className={
                        isWeekly
                          ? "mt-5 font-serif text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] text-white md:text-4xl"
                          : "group-hover:text-primary mt-5 font-serif text-2xl leading-[1.08] font-extrabold tracking-[-0.03em] transition-colors"
                      }
                    >
                      {item.title}
                    </h3>

                    <p
                      className={
                        isWeekly
                          ? "mt-2.5 max-w-2xl text-sm leading-relaxed text-white/75"
                          : "text-muted-foreground mt-2.5 text-sm leading-relaxed"
                      }
                    >
                      {item.tagline}
                    </p>

                    {item.description && (
                      <p
                        className={
                          isWeekly
                            ? "mt-2 max-w-2xl text-sm leading-relaxed text-white/70"
                            : "text-muted-foreground mt-2 text-sm leading-relaxed"
                        }
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  {isWeekly ? (
                    <div className="mt-6 shrink-0 lg:mt-0">
                      <Button variant="red" nativeButton={false} render={<Link href="#services" />}>
                        <span>See the schedule</span>
                        <ArrowUpRightIcon size={15} />
                      </Button>
                    </div>
                  ) : (
                    item.image && (
                      // biome-ignore lint/performance/noImgElement: Sanity CDN image
                      <img
                        src={item.image}
                        alt={item.imageAlt ?? item.title}
                        loading="lazy"
                        decoding="async"
                        className="border-line mt-5 aspect-[16/10] w-full rounded-sm border object-cover"
                      />
                    )
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
};
