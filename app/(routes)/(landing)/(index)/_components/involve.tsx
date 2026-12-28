import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { FaRegHandshake } from "react-icons/fa6";
import { GoSponsorTiers } from "react-icons/go";
import { HiOutlineUsers } from "react-icons/hi2";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

const paths = [
  {
    number: "01",
    tag: "Membership",
    icon: HiOutlineUsers,
    title: "Join the family",
    description:
      "Create your account to stay connected, check in at services, and find your place to serve.",
    cta: "Create an account",
    href: "/sign-up",
    tone: "primary" as const,
  },
  {
    number: "02",
    tag: "Sponsorship",
    icon: GoSponsorTiers,
    title: "Sponsor a project",
    description:
      "Support the initiatives, outreach drives, and needs that keep our community moving forward.",
    cta: "Become a sponsor",
    href: "/partner?type=sponsor",
    tone: "card" as const,
  },
  {
    number: "03",
    tag: "Partnership",
    icon: FaRegHandshake,
    title: "Partner with us",
    description:
      "Stand with us through steady giving, active projects, or serving alongside our team.",
    cta: "Start a partnership",
    href: "/partner",
    tone: "inverse" as const,
  },
] as const;

export const InvolvedHeroComponent = () => {
  return (
    <section
      aria-label="Get Involved"
      className="bg-secondary relative flex-1 overflow-x-clip"
    >
      <Container className="py-16 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow lineClass="bg-primary" label="Find your place" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              There’s a next step
              <br />
              with your name on it.
            </h2>
          </div>

          <p className="text-muted-foreground max-w-xs text-sm leading-[1.7] md:text-right">
            Show up, give back, or build alongside us. Start wherever feels
            right.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-3">
          {paths.map(
            ({
              number,
              tag,
              icon: Icon,
              title,
              description,
              cta,
              href,
              tone,
            }) => {
              const isPrimary = tone === "primary";

              return (
                <Link
                  key={number}
                  href={href}
                  className="group focus-visible:ring-ring block rounded-xl focus-visible:ring-2 focus-visible:outline-none"
                >
                  <Frame
                    stacked
                    spacing="lg"
                    className="h-full rounded-2xl shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-2xl"
                  >
                    <FramePanel
                      className={cn(
                        "flex flex-col justify-between gap-6 px-6 py-7 sm:px-7 rounded-[20px]",
                        isPrimary &&
                          "bg-primary text-primary-foreground border-primary/40",
                      )}
                    >
                      <FrameHeader className="p-0">
                        <div
                          className={cn(
                            "flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.14em] uppercase",
                            isPrimary
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4",
                              isPrimary
                                ? "text-primary-foreground"
                                : "text-primary",
                            )}
                            aria-hidden="true"
                          />
                          <span>
                            {number} · {tag}
                          </span>
                        </div>
                      </FrameHeader>

                      <div>
                        <FrameTitle
                          className={cn(
                            "font-serif text-2xl font-extrabold tracking-[-0.04em] sm:text-3xl",
                            isPrimary && "text-primary-foreground",
                          )}
                        >
                          {title}
                        </FrameTitle>
                        <FrameDescription
                          className={cn(
                            "mt-3 text-sm leading-[1.7]",
                            isPrimary && "text-primary-foreground/85",
                          )}
                        >
                          {description}
                        </FrameDescription>
                      </div>
                    </FramePanel>

                    <FrameFooter
                      className={cn(
                        "flex-row items-center justify-between rounded-b-(--frame-radius) px-4 py-2.5 text-sm font-medium",
                        isPrimary ? "text-foreground" : "text-primary",
                      )}
                    >
                      <span>{cta}</span>
                      <ArrowRightIcon
                        size={16}
                        className={cn(
                          "transition-transform duration-200 group-hover:translate-x-1",
                          isPrimary ? "text-primary" : "text-current",
                        )}
                      />
                    </FrameFooter>
                  </Frame>
                </Link>
              );
            },
          )}
        </div>
      </Container>
    </section>
  );
};
