import type { Metadata } from "next";
import Link from "next/link";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Living Flames collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <div className="flex-1 divide-y overflow-x-clip">
      <Container className="py-14 md:py-24">
        <div className="mx-auto max-w-2xl">
          <Eyebrow lineClass="bg-primary" label="Privacy" />
          <h1 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
            Privacy Notice
          </h1>
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
            Last updated: December 2026
          </p>

          <Frame stacked className="mt-10 rounded-2xl">
            <FramePanel className="rounded-[20px] p-6 sm:p-8">
              <h2 className="mb-4 font-serif text-2xl font-bold tracking-[-0.03em]">
                Information We Collect
              </h2>
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                When you sign up, we collect your name, email address, and
                password. You may optionally provide your phone number,
                location, address, and birthday. We do not collect payment
                information — this site does not process payments.
              </p>

              <h2 className="mt-8 mb-4 font-serif text-2xl font-bold tracking-[-0.03em]">
                How We Use Your Information
              </h2>
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                We use your information to create and maintain your member
                account, record attendance at gatherings, and send you
                verification emails and account-related notifications. We do not
                sell or share your information with third parties.
              </p>

              <h2 className="mt-8 mb-4 font-serif text-2xl font-bold tracking-[-0.03em]">
                Your Consent
              </h2>
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                By signing up, you consent to our collection and use of your
                information as described in this notice. You may withdraw
                consent or request account deletion at any time through your
                dashboard settings or by contacting us.
              </p>

              <h2 className="mt-8 mb-4 font-serif text-2xl font-bold tracking-[-0.03em]">
                Contact Us
              </h2>
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                If you have questions about this privacy notice or your data,
                contact us at{" "}
                <a
                  href={`mailto:${process.env.GMAIL_USER}`}
                  className="text-primary underline"
                >
                  {process.env.GMAIL_USER}
                </a>
                .
              </p>
            </FramePanel>
          </Frame>

          <div className="mt-10 flex items-center gap-4">
            <Link
              href="/sign-up"
              className="text-primary text-sm font-medium hover:underline"
            >
              ← Back to Sign Up
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
