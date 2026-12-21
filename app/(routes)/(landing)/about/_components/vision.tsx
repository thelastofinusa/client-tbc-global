import { Card, CardContent, CardFooter, CardHeader } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const AboutVisionComponent = () => {
  return (
    <section
      aria-label="Mission and vision"
      className="bg-secondary relative flex-1 overflow-x-clip"
    >
      <Container className="py-14 md:py-24">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          {/* Mission */}
          <Card variant="border" className="justify-between p-0 md:col-span-7">
            <CardHeader className="border-line border-b px-6 pt-6 pb-4 sm:px-8 sm:pt-7">
              <div className="flex items-center justify-between gap-4">
                <Eyebrow label="01 · Our mission" className="text-primary" lineClass="bg-border" />
                <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
                  Daily Practice
                </span>
              </div>
            </CardHeader>

            <CardContent className="px-6 py-8 sm:px-8 sm:py-10">
              <h2 className="font-serif text-4xl leading-[0.98] font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl">
                Raising People.
                <br />
                <span className="text-primary">Revealing Christ.</span>
              </h2>

              <p className="text-muted-foreground mt-6 max-w-lg text-sm leading-[1.8] sm:text-base">
                We are committed to raising people through the teaching of the undiluted Word of
                God, intentional discipleship and spiritual formation, equipping them to live out
                the life of Christ and fulfil His purpose.
              </p>
            </CardContent>

            <CardFooter className="text-muted-foreground justify-between px-6 py-3.5 text-[11px] font-semibold tracking-[0.12em] uppercase sm:px-8">
              <span>Worship &amp; Discipleship</span>
              <span>Kudenda, Kaduna</span>
            </CardFooter>
          </Card>

          {/* Vision */}
          <Card variant="red" className="justify-between border-0 p-0 md:col-span-5">
            <CardHeader className="border-b border-white/15 px-6 pt-6 pb-4 sm:px-8 sm:pt-7">
              <div className="flex items-center justify-between gap-4">
                <Eyebrow
                  label="02 · Our vision"
                  className="text-accent"
                  lineClass="bg-primary-foreground/30"
                />
                <span className="text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase">
                  Horizon
                </span>
              </div>
            </CardHeader>

            <CardContent className="px-6 py-8 sm:px-8 sm:py-10">
              <h3 className="font-serif text-3xl leading-[1.04] font-extrabold tracking-[-0.05em] sm:text-4xl lg:text-[42px]">
                A Generation Aligned With Christ and Reflecting Him Everywhere.
              </h3>
              <p className="mt-5 text-sm leading-[1.8] text-white/85 sm:text-[15px]">
                We envision a generation deeply rooted in Christ, shaped by His Word, aligned with
                His nature and reflecting His life in every sphere of influence. A people whose
                lives, character and expressions make Christ known everywhere.
              </p>
            </CardContent>

            <CardFooter className="justify-between border-white/15 bg-black/15 px-6 py-3.5 text-[11px] font-semibold tracking-[0.12em] text-white/80 uppercase sm:px-8">
              <span>Shared Future</span>
              <span className="text-accent">On Fire</span>
            </CardFooter>
          </Card>
        </div>
      </Container>
    </section>
  );
};
