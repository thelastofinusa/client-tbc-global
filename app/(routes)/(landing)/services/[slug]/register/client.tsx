"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRightIcon, TicketIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import type * as z from "zod";
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Checkbox } from "~/components/shadcn/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/shadcn/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/shadcn/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/shadcn/select";
import { Textarea } from "~/components/shadcn/textarea";
import { toast } from "~/components/shadcn/toast";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { TurnstileWidget } from "~/components/shared/turnstile";
import { eventRegistrationSchema } from "~/lib/validators/event-registration";

type EventFormValues = z.infer<typeof eventRegistrationSchema>;

const PARTY_SIZES = [
  { value: "1", label: "1 person" },
  { value: "2", label: "2 people" },
  { value: "3", label: "3 people" },
  { value: "4", label: "4 people" },
  { value: "5", label: "5 people" },
  { value: "6", label: "6 people" },
  { value: "7", label: "7 people" },
  { value: "8", label: "8 people" },
  { value: "9", label: "9 people" },
  { value: "10", label: "10 people" },
];

type RegistrationResult = {
  ticketCode: string;
  status: string;
  eventTitle: string;
  eventStartsAt: string | null;
};

export default function EventRegisterClient() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";

  const [result, setResult] = React.useState<RegistrationResult | null>(null);
  const [notes, setNotes] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null,
  );

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventRegistrationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      partySize: 1,
      answers: {},
      consent: false as unknown as true,
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(values: EventFormValues) {
    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(slug)}/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            turnstileToken: turnstileToken ?? undefined,
            answers: notes.trim()
              ? { ...values.answers, notes: notes.trim() }
              : values.answers,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.add({
          type: "error",
          title: "Registration failed",
          description: data.error || "Something went wrong.",
        });
        return;
      }

      setResult({
        ticketCode: data.registration.ticketCode,
        status: data.registration.status,
        eventTitle: data.registration.eventTitle,
        eventStartsAt: data.registration.eventStartsAt,
      });
      setNotes("");
    } catch (err) {
      toast.add({
        type: "error",
        title: "Registration failed",
        description:
          err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  if (result) {
    const isRegistered = result.status === "registered";
    return (
      <main className="bg-background text-foreground divide-y">
        <Container className="mx-auto max-w-2xl py-12">
          <Frame stacked className="rounded-2xl">
            <FramePanel className="rounded-[20px] p-6 text-center sm:p-8">
              <TicketIcon className="text-primary mx-auto mb-4 size-12 shrink-0" />
              <FrameTitle className="font-serif text-3xl font-extrabold tracking-[-0.03em]">
                {isRegistered ? "Registration Complete" : "You're on the list"}
              </FrameTitle>
              <FrameDescription className="text-muted-foreground mt-4 text-sm leading-relaxed">
                {isRegistered
                  ? "You have successfully registered for "
                  : "The event is full, but we saved your place on the waitlist for "}
                <span className="text-foreground font-semibold">
                  {result.eventTitle}
                </span>
                .
              </FrameDescription>

              <div className="mt-6 flex flex-col gap-4">
                <div className="bg-muted/50 flex items-center justify-between gap-4 rounded-xl p-4">
                  <div className="text-left">
                    <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                      Ticket Code
                    </span>
                    <span className="mt-1 font-mono text-lg font-bold tabular-nums">
                      {result.ticketCode}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      isRegistered
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-700"
                    }`}
                  >
                    {isRegistered ? "Registered" : "Waitlisted"}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={`/services/${slug}`} />}
                >
                  <ArrowUpRightIcon className="size-3.5" />
                  <span>Back to Event</span>
                </Button>
              </div>
            </FramePanel>
          </Frame>
        </Container>
      </main>
    );
  }

  return (
    <main className="bg-background text-foreground divide-y">
      <Container className="mx-auto max-w-2xl py-8">
        <Frame stacked className="rounded-2xl">
          <FramePanel className="rounded-[20px] p-6 sm:p-8">
            <FrameHeader className="gap-2 p-0">
              <Eyebrow label="Event Registration" className="text-primary" />
              <FrameTitle className="font-serif text-3xl font-extrabold tracking-[-0.03em]">
                Register for Event
              </FrameTitle>
              <FrameDescription className="text-muted-foreground text-sm leading-relaxed">
                Fill in your details to reserve your spot. You will receive a
                ticket code right away.
              </FrameDescription>
            </FrameHeader>

            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-6"
              noValidate
            >
              <FieldGroup className="gap-5">
                <Field data-invalid={form.formState.errors.fullName && true}>
                  <FieldLabel htmlFor="registration-full-name">
                    Full Name
                  </FieldLabel>
                  <InputGroup className="bg-background">
                    <InputGroupAddon>
                      <span className="text-muted-foreground text-xs">
                        Name
                      </span>
                    </InputGroupAddon>
                    <InputGroupInput
                      {...form.register("fullName")}
                      id="registration-full-name"
                      type="text"
                      placeholder="Full Name"
                      autoComplete="name"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(form.formState.errors.fullName)}
                    />
                  </InputGroup>
                  <FieldError errors={[form.formState.errors.fullName]} />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={form.formState.errors.email && true}>
                    <FieldLabel htmlFor="registration-email">Email</FieldLabel>
                    <InputGroup className="bg-background">
                      <InputGroupAddon>
                        <span className="text-muted-foreground text-xs">@</span>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...form.register("email")}
                        id="registration-email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        disabled={isSubmitting}
                        aria-invalid={Boolean(form.formState.errors.email)}
                      />
                    </InputGroup>
                    <FieldError errors={[form.formState.errors.email]} />
                  </Field>

                  <Field data-invalid={form.formState.errors.phone && true}>
                    <FieldLabel htmlFor="registration-phone">Phone</FieldLabel>
                    <InputGroup className="bg-background">
                      <InputGroupAddon>
                        <span className="text-muted-foreground text-xs">
                          Tel
                        </span>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...form.register("phone")}
                        id="registration-phone"
                        type="tel"
                        placeholder="+234 ..."
                        autoComplete="tel"
                        disabled={isSubmitting}
                        aria-invalid={Boolean(form.formState.errors.phone)}
                      />
                    </InputGroup>
                    <FieldError errors={[form.formState.errors.phone]} />
                  </Field>
                </div>

                <Field data-invalid={form.formState.errors.partySize && true}>
                  <FieldLabel htmlFor="registration-party-size">
                    Party Size
                  </FieldLabel>
                  <Controller
                    control={form.control}
                    name="partySize"
                    render={({ field }) => (
                      <Select
                        items={PARTY_SIZES}
                        value={String(field.value)}
                        onValueChange={(value) => field.onChange(Number(value))}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger
                          id="registration-party-size"
                          aria-invalid={Boolean(
                            form.formState.errors.partySize,
                          )}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PARTY_SIZES.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError errors={[form.formState.errors.partySize]} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="registration-notes">
                    Additional Notes
                  </FieldLabel>
                  <Textarea
                    id="registration-notes"
                    placeholder="Questions, accessibility needs, or anything we should know."
                    rows={3}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    disabled={isSubmitting}
                    maxLength={500}
                    className="bg-background"
                  />
                  <p className="text-muted-foreground text-xs">
                    Optional. Shared with the event team.
                  </p>
                </Field>
                <Controller
                  control={form.control}
                  name="consent"
                  render={({ field, fieldState }) => (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-start gap-2.5">
                        <Checkbox
                          id="registration-consent"
                          checked={Boolean(field.value)}
                          onCheckedChange={(val) =>
                            field.onChange(Boolean(val))
                          }
                          disabled={isSubmitting}
                          className="mt-0.5"
                        />
                        <label
                          htmlFor="registration-consent"
                          className="text-muted-foreground cursor-pointer text-xs leading-relaxed"
                        >
                          I accept the{" "}
                          <Link
                            href="/privacy"
                            className="text-foreground hover:text-primary font-medium underline underline-offset-4 transition-colors"
                            target="_blank"
                          >
                            Privacy Notice
                          </Link>{" "}
                          and consent to its terms.
                        </label>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </div>
                  )}
                />

                <TurnstileWidget
                  onVerify={setTurnstileToken}
                  onExpire={() => setTurnstileToken(null)}
                />
              </FieldGroup>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full"
                disabled={isSubmitting}
                isLoading={isSubmitting}
                loadingTxt="Registering.."
              >
                Register for Event
              </Button>
            </form>
          </FramePanel>
        </Frame>
      </Container>
    </main>
  );
}
