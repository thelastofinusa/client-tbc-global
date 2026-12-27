"use client";

import { createAuthClient } from "better-auth/client";
import type { Route } from "next";
import { useCallback, useEffect, useState } from "react";
import { auth } from "./auth";

// `auth` (the full BetterAuth instance) isn't structurally `BetterAuthClientOptions`,
// but the client reads `baseURL` etc. from it at runtime, so we cast through `any`.
export const authClient = createAuthClient(auth as any) as any;

/** React-friendly session hook built on top of `authClient.getSession()`. */
export function useSession() {
  const [data, setData] = useState<any>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authClient
      .getSession()
      .then((res: any) => {
        if (!cancelled) {
          setData(res?.data ?? null);
          setIsPending(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsPending(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refetch = useCallback(() => {
    setIsPending(true);
    return authClient
      .getSession()
      .then((res: any) => {
        setData(res?.data ?? null);
        setIsPending(false);
      })
      .catch(() => {
        setIsPending(false);
      });
  }, []);

  return { data, isPending, isRefetching: false, error: null, refetch };
}

export async function signOut(redirect?: Route) {
  await authClient.signOut();
  // Full load on purpose: drops every signed-in page the client router has cached.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.assign(redirect ?? "/");
}
