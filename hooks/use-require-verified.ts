"use client";

import { useToggle } from "~/components/providers/toggle";
import { authClient } from "~/lib/auth/client";

export function useRequireVerified() {
  const { data: session } = authClient.useSession();
  const { open } = useToggle("verify-email");

  const isVerified = Boolean(session?.user?.emailVerified);

  /** Runs `action` only if the user's email is verified; otherwise opens the verify dialog. */
  function requireVerified(action: () => void | Promise<void>) {
    if (!isVerified) {
      open();
      return false;
    }
    void action();
    return true;
  }

  return { isVerified, requireVerified, openVerifyDialog: open };
}
