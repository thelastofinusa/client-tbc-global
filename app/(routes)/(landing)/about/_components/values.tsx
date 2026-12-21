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
    title: "Christ At The Centre",
    description:
      "Jesus is our message, our model and our pursuit. Everything we believe, teach and do flows from our love for Him.",
  },
  {
    number: "02",
    icon: HiOutlineUsers,
    title: "The Word Above All",
    description:
      "We are committed to the undiluted Word of God. It is our foundation, our guide and the truth by which we live.",
  },
  {
    number: "03",
    icon: GoFlame,
    title: "Growth Is Our Culture",
    description:
      "We believe every believer is called to grow. Through discipleship, fellowship and intentional spiritual formation, we help people become all God has called them to be.",
  },
  {
    number: "04",
    icon: RiMapPinRangeLine,
    title: "A Life That Reflects Christ",
    description:
      "Our faith must find expression in our everyday lives. We are called to carry the nature, love and character of Jesus into our homes, communities and everywhere we find ourselves.",
  },
];

export const AboutValuesComponent = () => {
  return (
    <section aria-label="Our values" className="bg-secondary relative flex-1 overflow-x-clip">
      <Container>
        <div className="py-12 md:py-20">
          <Eyebrow label="What guides us" lineClass="bg-primary" />
          <h2 className="mt-5 mb-8 font-serif text-5xl font-bold tracking-[-0.06em] md:text-6xl md:leading-[1.05]">
            The convictions that
            <br />
            shape who we are.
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
                      className={cn(
                        "mt-2 text-sm leading-[1.7]",
                        isFeature
                          ? "text-primary-foreground/85 max-w-sm"
                          : isWide
                            ? "text-muted-foreground max-w-2xl"
                            : "text-muted-foreground max-w-sm",
                      )}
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
