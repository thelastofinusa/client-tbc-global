import { FiClock } from "react-icons/fi";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

type ServiceItem = {
  id: string;
  day: string;
  name: string;
  time: string;
  kind: "weekly" | "special";
  description?: string;
};

const services: ServiceItem[] = [
  {
    id: "sunday-worship",
    day: "Saturday",
    name: "Saturday service",
    time: "2:00 PM & 4:30 PM",
    kind: "weekly",
    description:
      "A vibrant corporate gathering for worship, the Word, prayer, and fellowship for the whole family.",
  },
  {
    id: "wednesday-word",
    day: "Wednesday",
    name: "Midweek Word & Prayer",
    time: "5:30 PM",
    kind: "weekly",
    description:
      "An intimate evening of verse-by-verse teaching, intercession, and spiritual refreshment to anchor your week.",
  },
  {
    id: "friday-mercy",
    day: "Friday",
    name: "3 Nights of Mercy",
    time: "6:00 PM",
    kind: "special",
    description:
      "Our monthly gathering dedicated to fervent prayer, the ministry of the Word, and encounters with God’s mercy.",
  },
];

export const ServiceTime = async () => {
  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        {/* Editorial masthead header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Eyebrow label="Weekly Rhythm" className="text-primary" />
            <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl md:text-6xl">
              Service Schedule
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {services.map((s, idx) => (
              <span
                key={s.id}
                className={
                  idx === 0
                    ? "border-navy bg-navy text-accent rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase"
                    : "border-line bg-card text-muted-foreground rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase"
                }
              >
                {s.day.slice(0, 3)}
              </span>
            ))}
          </div>
        </div>

        {services.length === 0 ? (
          <div className="border-line bg-card mt-10 rounded-sm border border-dashed p-8">
            <p className="text-muted-foreground text-sm">
              Our schedule is being updated. Check back shortly.
            </p>
          </div>
        ) : (
          <div className="divide-y lg:divide-y-0 lg:divide-x mt-10 grid gap-px overflow-hidden rounded-sm border lg:grid-cols-3">
            {services.map((item, index) => {
              const isPrimary = index === 0;

              return (
                <article
                  key={item.id}
                  className={
                    isPrimary
                      ? "bg-navy flex flex-col justify-between p-6 text-white sm:p-8"
                      : "bg-card hover:bg-muted flex flex-col justify-between p-6 transition-colors sm:p-8"
                  }
                >
                  <div>
                    {/* Index + Day + Kind strip */}
                    <div
                      className={
                        isPrimary
                          ? "flex items-center justify-between gap-3 border-b border-white/15 pb-4"
                          : "border-line flex items-center justify-between gap-3 border-b pb-4"
                      }
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={
                            isPrimary
                              ? "text-accent font-mono text-xs font-bold tracking-[0.18em]"
                              : "text-primary font-mono text-xs font-bold tracking-[0.18em]"
                          }
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={
                            isPrimary
                              ? "text-[11px] font-bold tracking-[0.18em] text-white/85 uppercase"
                              : "text-foreground text-[11px] font-bold tracking-[0.18em] uppercase"
                          }
                        >
                          {item.day}
                        </span>
                      </div>

                      <span
                        className={
                          isPrimary
                            ? "rounded-sm border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] text-white uppercase"
                            : "border-line bg-muted text-muted-foreground rounded-sm border px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] uppercase"
                        }
                      >
                        {item.kind === "weekly" ? "Weekly" : "Special event"}
                      </span>
                    </div>

                    <h3 className="mt-6 font-serif text-2xl leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-3xl">
                      {item.name}
                    </h3>

                    {item.description && (
                      <p
                        className={
                          isPrimary
                            ? "mt-3 text-sm leading-relaxed text-white/75"
                            : "text-muted-foreground mt-3 text-sm leading-relaxed"
                        }
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Pinned time footer row */}
                  <div
                    className={
                      isPrimary
                        ? "text-accent mt-8 flex items-center gap-2 border-t border-white/15 pt-4 font-mono text-xs font-bold tracking-[0.06em] uppercase"
                        : "border-line text-foreground mt-8 flex items-center gap-2 border-t pt-4 font-mono text-xs font-bold tracking-[0.06em] uppercase"
                    }
                  >
                    <FiClock size={14} aria-hidden="true" />
                    <span>{item.time}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};
