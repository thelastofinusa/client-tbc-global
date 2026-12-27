import { type NextRequest, NextResponse } from "next/server";
import { auth } from "~/lib/auth/auth";

const AUTH_ROUTES = new Set(["/sign-in", "/sign-up", "/forget-password"]);
const SIGNED_IN_REDIRECT = "/dashboard";

async function getSession(request: NextRequest) {
  return auth.api.getSession({ headers: request.headers }).catch(() => null);
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (AUTH_ROUTES.has(pathname)) {
    const session = await getSession(request);
    if (session?.user) {
      const url = request.nextUrl.clone();
      url.pathname = SIGNED_IN_REDIRECT;
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Protect dashboard routes: redirect to sign-in if no session.
  if (pathname.startsWith("/dashboard")) {
    const session = await getSession(request);
    if (!session?.user) {
      const url = request.nextUrl.clone();
      url.pathname = "/sign-in";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sign-in",
    "/sign-up",
    "/forget-password",
  ],
};
