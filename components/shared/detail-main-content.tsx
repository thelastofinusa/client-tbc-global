/** biome-ignore-all lint/performance/noImgElement: ignore */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import { PortableText, type PortableTextBlock } from "@portabletext/react";
import { CheckCircle2Icon, TargetIcon } from "lucide-react";
import type React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export interface DetailGalleryItem {
  _key?: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface DetailPurpose {
  eyebrow?: string;
  heading?: string;
  description?: string;
  objectives?: string[];
  footerLeft?: string;
  footerRight?: string;
}

export type DetailBody =
  | {
      kind: "portableText";
      value: NonNullable<React.ComponentProps<typeof PortableText>["value"]>;
    }
  | { kind: "paragraphs"; paragraphs: string[] };

export interface DetailMainContentProps {
  aboutHeading?: string;
  aboutEyebrow?: string;
  about?: DetailBody;
  purpose?: DetailPurpose;
  gallery?: DetailGalleryItem[];
  galleryEyebrow?: string;
  galleryHeading?: string;
  aside?: React.ReactNode;
  className?: string;
}

export const DetailMainContent: React.FC<DetailMainContentProps> = ({
  aboutHeading = "What this is about",
  aboutEyebrow = "Overview",
  about,
  purpose,
  gallery = [],
  galleryEyebrow = "From the Field",
  galleryHeading = "Gallery",
  aside,
  className,
}) => {
  const objectives = purpose?.objectives ?? [];
  const hasAbout =
    about &&
    (about.kind === "portableText"
      ? Array.isArray(about.value) && about.value.length > 0
      : about.paragraphs.length > 0);

  return (
    <section className={className ?? "bg-secondary py-12 md:py-16"}>
      <Container>
        <div
          className={
            aside
              ? "grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start xl:gap-14"
              : "mx-auto max-w-4xl"
          }
        >
          {/* Left Column: About, Purpose & Gallery */}
          <div className="space-y-12">
            {hasAbout && (
              <div>
                <Eyebrow label={aboutEyebrow} className="text-primary" />
                <h2 className="mt-2 font-serif text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                  {aboutHeading}
                </h2>
                <div className="text-foreground/85 mt-4 space-y-4 text-base leading-relaxed">
                  {about.kind === "portableText" ? (
                    <PortableText
                      value={about.value}
                      components={{
                        block: {
                          normal: ({ children }) => <p>{children}</p>,
                          h2: ({ children }) => (
                            <h3 className="text-foreground mt-6 font-serif text-2xl font-bold">
                              {children}
                            </h3>
                          ),
                          h3: ({ children }) => (
                            <h4 className="text-foreground mt-5 font-serif text-xl font-bold">
                              {children}
                            </h4>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote className="border-primary text-muted-foreground border-l-2 pl-4 italic">
                              {children}
                            </blockquote>
                          ),
                        },
                        list: {
                          bullet: ({ children }) => (
                            <ul className="list-disc space-y-1.5 pl-5">
                              {children}
                            </ul>
                          ),
                          number: ({ children }) => (
                            <ol className="list-decimal space-y-1.5 pl-5">
                              {children}
                            </ol>
                          ),
                        },
                      }}
                    />
                  ) : (
                    about.paragraphs.map((text, idx) => <p key={idx}>{text}</p>)
                  )}
                </div>
              </div>
            )}

            {purpose && (
              <Frame stacked className="rounded-2xl">
                <FramePanel className="rounded-[20px] p-6 sm:p-8">
                  <FrameHeader className="border-border flex-row items-center gap-2 border-b p-0 pb-4">
                    <TargetIcon
                      className="text-primary size-4"
                      aria-hidden="true"
                    />
                    <span className="text-primary font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                      {purpose.eyebrow ?? "Purpose & Objectives"}
                    </span>
                  </FrameHeader>

                  {purpose.heading && (
                    <h2 className="mt-5 font-serif text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                      {purpose.heading}
                    </h2>
                  )}
                  {purpose.description && (
                    <FrameDescription className="mt-3 text-sm leading-relaxed sm:text-base">
                      {purpose.description}
                    </FrameDescription>
                  )}

                  {objectives.length > 0 && (
                    <ul className="border-border mt-6 space-y-3 border-t pt-6">
                      {objectives.map((objective, idx) => (
                        <li
                          key={`${objective}-${idx}`}
                          className="flex items-start gap-2.5 text-sm leading-relaxed"
                        >
                          <CheckCircle2Icon className="text-primary mt-0.5 size-4 shrink-0" />
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </FramePanel>

                {(purpose.footerLeft ||
                  purpose.footerRight ||
                  objectives.length > 0) && (
                  <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase sm:px-8">
                    <span>
                      {purpose.footerLeft ?? `${objectives.length} Objectives`}
                    </span>
                    <span>{purpose.footerRight ?? ""}</span>
                  </FrameFooter>
                )}
              </Frame>
            )}

            {gallery.length > 0 && (
              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Eyebrow label={galleryEyebrow} className="text-primary" />
                    <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                      {galleryHeading}
                    </h2>
                  </div>
                  <span className="text-muted-foreground font-mono text-[11px] font-medium tracking-[0.08em] uppercase">
                    {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((photo, idx) => (
                    <figure key={photo._key ?? idx} className="group">
                      <Frame stacked spacing="xs" className="rounded-2xl">
                        <FramePanel className="bg-muted aspect-4/3 overflow-hidden rounded-[20px] p-0">
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </FramePanel>
                        {photo.caption && (
                          <FrameFooter className="px-3.5 py-2.5">
                            <figcaption className="text-muted-foreground text-xs leading-relaxed">
                              {photo.caption}
                            </figcaption>
                          </FrameFooter>
                        )}
                      </Frame>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Aside */}
          {aside && (
            <aside className="space-y-5 lg:sticky lg:top-32">{aside}</aside>
          )}
        </div>
      </Container>
    </section>
  );
};
