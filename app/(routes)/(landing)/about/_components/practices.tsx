import { cn } from "cn";
import { Image } from "keltra/image/next";
import { Card, CardContent } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

const practices = [
  {
    number: "01",
    title: "Gather",
    description: "Worship together and find a community where you can be yourself.",
  },
  {
    number: "02",
    title: "Grow",
    description: "Build your faith, ask honest questions, and discover how you can contribute.",
  },
  {
    number: "03",
    title: "Give",
    description: "Put compassion into action through projects that support our neighbours.",
  },
];

export const AboutPracticesComponent = () => {
  return (
    <section aria-label="Our rhythms" className="w-full pb-16 md:pb-24">
      <Container className="py-10 md:py-16">
        {/* Split masthead */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow label="What this looks like" lineClass="bg-primary" />
            <h2 className="mt-5 font-serif text-4xl leading-[0.98] font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl">
              Gather. Grow. <em className="text-primary not-italic">Give.</em>
            </h2>
          </div>

          <p className="text-muted-foreground max-w-md text-sm leading-[1.8] md:text-right">
            Three simple rhythms that shape life at The Burning Church—worshipping together, growing
            in faith, and caring for our neighbours.
          </p>
        </div>

        {/* Panoramic framed photo */}
        <div className="border-line bg-secondary relative mt-8 aspect-[16/9] w-full overflow-hidden border p-2 md:mt-10 md:aspect-[2.35] md:p-2.5">
          <div className="relative size-full overflow-hidden">
            <Image
              src="/belief.avif"
              alt="A community gathered around a table"
              className="pointer-events-none absolute inset-0 size-full object-cover object-center"
              fill
            />
          </div>
        </div>

        {/* Overlapping 3-column Card triptych */}
        <ol className="relative z-10 mt-4 grid grid-cols-1 gap-3 px-0 md:grid-cols-3 lg:-mt-16 lg:px-6">
          {practices.map(({ number, title, description }, i) => {
            const isMiddle = i === 1;

            return (
              <li key={number} className="flex">
                <Card
                  variant={isMiddle ? "red" : "border"}
                  className={cn(
                    "flex w-full flex-col justify-between p-6 md:p-7",
                    isMiddle ? "border-0" : "bg-card",
                  )}
                >
                  <CardContent className="p-0">
                    <h3 className="mt-3 font-serif text-2xl leading-[1.08] font-extrabold tracking-[-0.04em] md:text-3xl">
                      {title}
                    </h3>
                    <p
                      className={
                        isMiddle
                          ? "mt-2.5 text-sm leading-[1.7] text-white/85"
                          : "text-muted-foreground mt-2.5 text-sm leading-[1.7]"
                      }
                    >
                      {description}
                    </p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
};
