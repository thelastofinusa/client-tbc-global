"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Redirects to sign-in on mount when the dashboard viewer is null (not signed in). */
export default function SignInRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/sign-in");
  }, [router]);
  return null;
}
