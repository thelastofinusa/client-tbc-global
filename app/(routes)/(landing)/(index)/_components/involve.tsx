import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { FaRegHandshake } from "react-icons/fa6";
import { GoSponsorTiers } from "react-icons/go";
import { HiOutlineUsers } from "react-icons/hi2";
import { Card, CardContent, CardFooter, CardHeader } from "~/components/shadcn/card";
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
    variant: "red" as const,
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
    variant: "border" as const,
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
    variant: "dark" as const,
  },
] as const;

export const InvolvedHeroComponent = () => {
  return (
    <section aria-label="Get Involved" className="bg-secondary relative flex-1 overflow-x-clip">
      <Container className="py-16 md:py-24">
        <div className="border-line flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow lineClass="bg-primary" label="Find your place" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              There’s a next step
              <br />
              with your name on it.
            </h2>
          </div>

          <p className="text-muted-foreground max-w-xs text-sm leading-[1.7] md:text-right">
            Show up, give back, or build alongside us. Start wherever feels right.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-3">
          {paths.map(({ number, tag, icon: Icon, title, description, cta, href, variant }) => {
            const isRed = variant === "red";
            const isDark = variant === "dark";

            return (
              <Link key={number} href={href} className="group block focus-visible:outline-none">
                <Card
                  variant={variant}
                  className={
                    isRed || isDark
                      ? "h-full justify-between border-0 p-0 transition-transform duration-200 group-hover:-translate-y-0.5"
                      : "hover:border-primary h-full justify-between p-0 transition-all duration-200 group-hover:-translate-y-0.5"
                  }
                >
                  <CardHeader className="px-6 pt-7 sm:px-7">
                    <div
                      className={
                        isRed
                          ? "flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] text-white/85 uppercase"
                          : isDark
                            ? "flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] text-white/75 uppercase"
                            : "text-muted-foreground flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] uppercase"
                      }
                    >
                      <Icon
                        className={
                          isRed
                            ? "size-4 text-white/90"
                            : isDark
                              ? "text-accent size-4"
                              : "text-primary size-4"
                        }
                        aria-hidden="true"
                      />
                      <span>
                        {number} · {tag}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="px-6 py-6 sm:px-7">
                    <h3 className="font-serif text-2xl font-extrabold tracking-[-0.04em] sm:text-3xl">
                      {title}
                    </h3>
                    <p
                      className={
                        isRed || isDark
                          ? "mt-3 text-sm leading-[1.7] text-white/80"
                          : "text-muted-foreground mt-3 text-sm leading-[1.7]"
                      }
                    >
                      {description}
                    </p>
                  </CardContent>

                  <CardFooter
                    className={
                      isRed
                        ? "justify-between border-white/15 bg-black/15 px-6 py-4 text-sm font-medium text-white sm:px-7"
                        : isDark
                          ? "justify-between border-white/10 bg-black/20 px-6 py-4 text-sm font-medium text-white sm:px-7"
                          : "text-primary justify-between bg-muted px-6 py-4 text-sm font-medium sm:px-7"
                    }
                  >
                    <span>{cta}</span>
                    <ArrowRightIcon
                      size={16}
                      className={
                        isRed
                          ? "text-accent transition-transform duration-200 group-hover:translate-x-1"
                          : isDark
                            ? "text-accent transition-transform duration-200 group-hover:translate-x-1"
                            : "text-primary transition-transform duration-200 group-hover:translate-x-1"
                      }
                    />
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
};
