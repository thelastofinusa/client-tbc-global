import { GoFlame } from "react-icons/go";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

const storyChapters = [
  {
    step: "01",
    label: "Knowing Him",
    text: "We believe there is more to following Jesus than simply attending a gathering. It is about knowing Him, growing in Him, and becoming all He has called us to be.",
  },
  {
    step: "02",
    label: "Growing Together",
    text: "At The Burning Church Global, you will find a people growing together in faith, learning the truth of God’s Word, sharing life, and helping one another become more like Christ.",
  },
  {
    step: "03",
    label: "Room for You",
    text: "Whether you are finding your way back to God, discovering your faith for the first time, or longing for a deeper walk with Jesus, there is room to grow here.",
  },
] as const;

export const AboutStoryComponent = () => {
  return (
    <section aria-label="Our story" className="w-full">
      <Container className="py-14 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow
              label="A church with its doors open"
              lineClass="bg-primary"
            />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              There Is A Place
              <br />
              For <em className="text-primary not-italic">You Here.</em>
            </h2>
          </div>

          <p className="text-muted-foreground max-w-xs text-sm leading-[1.7] md:text-right">
            A family growing together in faith, learning God’s Word, and making
            room for everyone.
          </p>
        </div>

        <Frame stacked className="mt-10 rounded-2xl md:mt-12">
          <FramePanel className="overflow-hidden rounded-[20px] p-0">
            <div className="divide-border grid grid-cols-1 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
              {storyChapters.map(({ step, label, text }) => (
                <article
                  key={step}
                  className="flex flex-col justify-between gap-6 p-6 sm:p-8"
                >
                  <FrameHeader className="flex-row items-center justify-between gap-3 p-0">
                    <span className="text-primary font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                      {step} · {label}
                    </span>
                  </FrameHeader>

                  <FrameDescription className="text-muted-foreground text-sm leading-[1.85] sm:text-[15px]">
                    {text}
                  </FrameDescription>
                </article>
              ))}
            </div>
          </FramePanel>

          <FrameFooter className="flex-col items-start justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <span className="bg-secondary/12 grid size-10 shrink-0 place-items-center rounded-lg border">
                <GoFlame size={18} aria-hidden="true" />
              </span>
              <strong className="font-serif text-lg leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-xl">
                You belong. You are loved.
              </strong>
            </div>

            <span className="text-muted-foreground text-[10px] font-medium tracking-[0.12em] uppercase">
              And there is so much more to discover in Christ.
            </span>
          </FrameFooter>
        </Frame>
      </Container>
    </section>
  );
};
