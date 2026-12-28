"use client";

import { usePathname } from "next/navigation";
import * as React from "react";
import { useToggle } from "~/components/providers/toggle";
import { Button } from "~/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/shadcn/dialog";
import { toast } from "~/components/shadcn/toast";
import { authClient, useSession } from "~/lib/auth/client";
import { safeNext } from "~/lib/utils";

function buildVerifyEmailHref(email: string, nextPath: string | null) {
  const params = new URLSearchParams({ email });
  if (nextPath) params.set("next", nextPath);
  return `/verify-email?${params.toString()}`;
}

export function VerifyEmailDialog() {
  const { isOpen, close } = useToggle("verify-email");
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sending, setSending] = React.useState(false);

  const email = session?.user?.email;

  async function handleSendAndRedirect() {
    if (!email) return;
    setSending(true);
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });
      if (res?.error) throw res.error;

      const params = new URLSearchParams(window.location.search);
      const explicitNext = safeNext(params.get("next"));
      const currentWithQuery =
        pathname && !pathname.startsWith("/verify-email")
          ? `${pathname}${window.location.search}`
          : "/dashboard";
      const returnTo = explicitNext ?? currentWithQuery;

      close();
      toast.add({
        type: "info",
        title: "Verification code sent",
        description: `Check ${email} — redirecting to verification.`,
      });
      location.assign(buildVerifyEmailHref(email, returnTo));
    } catch (e) {
      toast.add({
        type: "error",
        title: "Could not send code",
        description:
          e instanceof Error ? e.message : "Please try again shortly.",
      });
      setSending(false);
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !sending) close();
      }}
    >
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl tracking-tight">
            Verify your email
          </DialogTitle>
          <DialogDescription>
            Verify{" "}
            <span className="text-foreground font-medium">
              {email ?? "your email address"}
            </span>{" "}
            before making profile changes. We’ll send a code and take you to the
            verification page.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex flex-col gap-2">
          <Button
            type="button"
            disabled={sending || !email}
            isLoading={sending}
            loadingTxt="Sending.."
            onClick={handleSendAndRedirect}
          >
            Send verification code
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={sending}
            onClick={close}
          >
            Not now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
