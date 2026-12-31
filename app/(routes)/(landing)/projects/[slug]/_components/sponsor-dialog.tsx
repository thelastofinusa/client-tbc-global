"use client";

import { track } from "@vercel/analytics";
import { CheckIcon, CopyIcon, HeartHandshakeIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Button } from "~/components/shadcn/button";
import { Checkbox } from "~/components/shadcn/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/shadcn/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/shadcn/field";
import { Input } from "~/components/shadcn/input";
import { Textarea } from "~/components/shadcn/textarea";
import { TurnstileWidget } from "~/components/shared/turnstile";
import { createSupporterPledge } from "~/lib/dashboard/actions";

export function SponsorProjectDialog({
  projectSlug,
  projectTitle,
  trigger,
}: {
  projectSlug: string;
  projectTitle: string;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [referenceCode, setReferenceCode] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setNotes("");
    setCompany("");
    setConsent(false);
    setTurnstileToken(null);
    setError(null);
    setReferenceCode("");
    setSubmitted(false);
    setCopied(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please accept the Privacy Notice to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await createSupporterPledge({
        type: "sponsor",
        fullName,
        email,
        phone,
        plan: "One-time / Project",
        projectId: projectSlug,
        projectTitle,
        notes,
        company,
        consent,
        turnstileToken: turnstileToken ?? undefined,
      });
      setReferenceCode(result?.referenceCode ?? "");
      track("pledge_submitted", {
        type: "sponsor",
        plan: "One-time / Project",
        hasProject: true,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        {submitted ? (
          <div className="flex flex-col items-start gap-4 py-4">
            <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
              <HeartHandshakeIcon size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-primary font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
                Sponsorship received
              </p>
              <DialogTitle className="mt-1 font-serif text-2xl font-extrabold tracking-[-0.03em]">
                Thank you, {fullName.split(" ")[0] || "friend"}.
              </DialogTitle>
              <DialogDescription className="mt-2 text-sm leading-relaxed">
                We sent next steps for{" "}
                <strong className="text-foreground">{projectTitle}</strong> to{" "}
                <strong className="text-foreground">{email}</strong>.
              </DialogDescription>
              {referenceCode && (
                <div className="border-border bg-background mt-4 flex items-center gap-2 rounded-lg border p-3">
                  <span className="text-muted-foreground text-[10px] font-medium tracking-[0.12em] uppercase">
                    Reference code
                  </span>
                  <span className="text-foreground font-mono text-xs font-bold">
                    {referenceCode}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(referenceCode);
                      setCopied(true);
                    }}
                  >
                    {copied ? (
                      <CheckIcon size={14} aria-hidden="true" />
                    ) : (
                      <CopyIcon size={14} aria-hidden="true" />
                    )}
                    <span className="ml-1.5 text-[10px] font-medium">
                      {copied ? "Copied" : "Copy"}
                    </span>
                  </Button>
                </div>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl font-extrabold tracking-[-0.03em]">
                Sponsor this project
              </DialogTitle>
              <DialogDescription>
                Pledge support for{" "}
                <strong className="text-foreground">{projectTitle}</strong>. Our
                team will follow up with bank details and next steps.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="mt-2">
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="sponsor-dialog-name">
                    Full Name
                  </FieldLabel>
                  <Input
                    id="sponsor-dialog-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="sponsor-dialog-email">
                      Email Address
                    </FieldLabel>
                    <Input
                      id="sponsor-dialog-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sponsor-dialog-phone">
                      Phone (Optional)
                    </FieldLabel>
                    <Input
                      id="sponsor-dialog-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 ..."
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="sponsor-dialog-notes">
                    Notes (Optional)
                  </FieldLabel>
                  <Textarea
                    id="sponsor-dialog-notes"
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anything you'd like us to know..."
                  />
                </Field>

                {/* Honeypot */}
                <div aria-hidden="true" className="absolute left-[-9999px]">
                  <FieldLabel htmlFor="sponsor-dialog-company">
                    Company
                  </FieldLabel>
                  <Input
                    id="sponsor-dialog-company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="sponsor-dialog-consent"
                    checked={consent}
                    onCheckedChange={(value) => setConsent(Boolean(value))}
                    disabled={submitting}
                    className="mt-0.5"
                  />
                  <label
                    htmlFor="sponsor-dialog-consent"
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

                <TurnstileWidget
                  onVerify={setTurnstileToken}
                  onExpire={() => setTurnstileToken(null)}
                />

                {error && <FieldError>{error}</FieldError>}

                <Button
                  type="submit"
                  size="lg"
                  isLoading={submitting}
                  loadingTxt="Submitting.."
                  className="w-full"
                >
                  Submit Sponsorship Request
                </Button>
              </FieldGroup>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
