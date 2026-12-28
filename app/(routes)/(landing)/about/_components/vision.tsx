import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const AboutVisionComponent = () => {
  return (
    <section
      aria-label="Mission and vision"
      className="bg-secondary relative flex-1 overflow-x-clip"
    >
      <Container className="py-14 md:py-24">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Mission */}
          <Frame stacked className="rounded-2xl md:col-span-7">
            <FramePanel className="flex flex-col justify-between gap-8 rounded-[20px] p-6 sm:p-8">
              <FrameHeader className="border-border flex-row items-center justify-between gap-4 border-b p-0 pb-4">
                <Eyebrow label="01 · Our mission" className="text-primary" />
                <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.14em] uppercase">
                  Daily Practice
                </span>
              </FrameHeader>

              <div className="my-2">
                <h2 className="font-serif text-4xl leading-[0.98] font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl">
                  Raising People.
                  <br />
                  <span className="text-primary">Revealing Christ.</span>
                </h2>

                <FrameDescription className="mt-6 max-w-lg text-sm leading-[1.8]">
                  We are committed to raising people through the teaching of the
                  undiluted Word of God, intentional discipleship and spiritual
                  formation, equipping them to live out the life of Christ and
                  fulfil His purpose.
                </FrameDescription>
              </div>
            </FramePanel>

            <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase">
              <span>Worship &amp; Discipleship</span>
              <span>Kudenda, Kaduna</span>
            </FrameFooter>
          </Frame>

          {/* Vision */}
          <Frame stacked className="rounded-2xl md:col-span-5">
            <FramePanel className="bg-primary text-primary-foreground border-primary/40 flex flex-col justify-between gap-8 rounded-[20px] p-6 sm:p-8">
              <FrameHeader className="border-primary-foreground/20 flex-row items-center justify-between gap-4 border-b p-0 pb-4">
                <Eyebrow
                  label="02 · Our vision"
                  className="text-primary-foreground/85"
                  lineClass="bg-primary-foreground/40"
                />
                <span className="text-primary-foreground/75 text-[10px] font-medium tracking-[0.14em] uppercase">
                  Horizon
                </span>
              </FrameHeader>

              <div className="my-2">
                <h3 className="font-serif text-3xl leading-[1.04] font-extrabold tracking-[-0.05em] sm:text-4xl">
                  A Generation Aligned With Christ and Reflecting Him
                  Everywhere.
                </h3>
                <FrameDescription className="text-primary-foreground/85 mt-5 text-sm leading-[1.8]">
                  We envision a generation deeply rooted in Christ, shaped by
                  His Word, aligned with His nature and reflecting His life in
                  every sphere of influence. A people whose lives, character and
                  expressions make Christ known everywhere.
                </FrameDescription>
              </div>
            </FramePanel>

            <FrameFooter className="flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase">
              <span>Shared Future</span>
              <span className="text-primary">On Fire</span>
            </FrameFooter>
          </Frame>
        </div>
      </Container>
    </section>
  );
};
