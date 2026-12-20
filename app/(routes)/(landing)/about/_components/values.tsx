import { cn } from "cn";
import { GoFlame } from "react-icons/go";
import { HiOutlineUsers } from "react-icons/hi2";
import { RiMapPinRangeLine } from "react-icons/ri";
import { TiHeartOutline } from "react-icons/ti";
import { Card, CardContent, CardHeader } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

const values = [
  {
    number: "01",
    icon: TiHeartOutline,
    title: "Love that shows up",
    description: "We choose kindness that moves beyond good intentions and into everyday life.",
  },
  {
    number: "02",
    icon: HiOutlineUsers,
    title: "Everyone belongs",
    description: "We make space for different stories, ages, questions, and ways to serve.",
  },
  {
    number: "03",
    icon: GoFlame,
    title: "Purpose in every person",
    description: "We encourage people to discover their gifts and use them with confidence.",
  },
  {
    number: "04",
    icon: RiMapPinRangeLine,
    title: "Rooted in community",
    description: "We are proud to call Kudenda home and committed to its people and future.",
  },
];

export const AboutValuesComponent = () => {
  return (
    <section aria-label="Our values" className="bg-secondary relative flex-1 overflow-x-clip">
      <Container>
        <div className="py-12 md:py-20">
          <Eyebrow label="What guides us" lineClass="bg-primary" />
          <h2 className="mt-5 mb-8 font-serif text-5xl font-bold tracking-[-0.06em] md:text-6xl md:leading-[1.05]">
            Four things we keep
            <br />
            coming back to.
          </h2>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:grid-rows-2">
            {values.map(({ number, icon: Icon, title, description }, i) => {
              const isFeature = i === 0;
              const isWide = i === 3;

              return (
                <Card
                  key={number}
                  variant={isFeature ? "red" : "border"}
                  className={cn(
                    "relative overflow-hidden",
                    isFeature
                      ? "min-h-64 justify-between border-0 p-7 md:row-span-2 md:p-9"
                      : `min-h-48 justify-between p-6 ${isWide ? "md:col-span-2" : ""}`,
                  )}
                >
                  <CardHeader className="relative z-10 flex flex-row items-start justify-between p-0">
                    <Icon className={isFeature ? "text-accent size-7" : "text-primary size-6"} />
                  </CardHeader>

                  <CardContent className="relative z-10 mt-10 p-0">
                    <h3
                      className={`font-serif font-bold tracking-[-0.03em] ${
                        isFeature ? "text-2xl md:text-3xl" : "text-xl"
                      }`}
                    >
                      {title}
                    </h3>
                    <p
                      className={`mt-2 max-w-sm text-sm leading-[1.7] ${
                        isFeature ? "text-primary-foreground/85" : "text-muted-foreground"
                      }`}
                    >
                      {description}
                    </p>
                  </CardContent>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute font-serif leading-[0.8] font-extrabold tracking-[-0.06em] select-none",
                      isFeature
                        ? "top-7 right-6 text-7xl text-white/10 md:top-8 md:right-7 md:text-8xl"
                        : "text-foreground/6 top-5 right-5 text-6xl sm:text-7xl",
                    )}
                  >
                    {number}
                  </span>
                </Card>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};
