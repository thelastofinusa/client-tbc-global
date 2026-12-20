import { createNeonAuth } from "@neon/auth/next/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

type NeonAuthInstance = ReturnType<typeof createNeonAuth>;

let _auth: NeonAuthInstance | null = null;

function getAuth(): NeonAuthInstance {
  if (_auth) return _auth;

  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

  if (!baseUrl) {
    throw new Error("Missing NEON_AUTH_BASE_URL.");
  }
  if (!cookieSecret) {
    throw new Error("Missing NEON_AUTH_COOKIE_SECRET.");
  }

  _auth = createNeonAuth({
    baseUrl,
    cookies: { secret: cookieSecret },
  });

  return _auth;
}

export const auth = new Proxy({} as NeonAuthInstance, {
  get(_target, prop, receiver) {
    const instance = getAuth();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

// One session lookup per request, however many components ask. Reads cookies, so render callers inside <Suspense>.
export const getUser = cache(async () => {
  await connection(); // stop prerendering here, before the SDK touches cookies (otherwise it logs a caught rejection)
  const user = (await getAuth().getSession()).data?.user;
  // `role` comes from Neon Auth's admin plugin ("admin" | "user"); the SDK's user type doesn't declare it yet.
  return user ? (user as typeof user & { role?: string | null }) : null;
});
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
