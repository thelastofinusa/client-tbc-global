import { NextResponse, type NextRequest } from "next/server";
import { auth } from "~/lib/auth/server";

const AUTH_ROUTES = new Set(["/sign-in", "/sign-up", "/forget-password"]);
const SIGNED_IN_REDIRECT = "/dashboard";

const authMiddleware = auth.middleware({ loginUrl: "/sign-in" });

export default async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Let Neon Auth finish OAuth session verifier exchanges first.
  if (searchParams.has("neon_auth_session_verifier")) {
    return authMiddleware(request);
  }

  if (AUTH_ROUTES.has(pathname)) {
    const session = await auth.getSession().catch(() => null);
    if (session?.data?.user) {
      const url = request.nextUrl.clone();
      url.pathname = SIGNED_IN_REDIRECT;
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return authMiddleware(request);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sign-in",
    "/sign-up",
    "/forget-password",
    // "/account/:path*",
    // "/wishlist",
    // "/checkout/:path*",
    // "/admin/:path*",
    {
      source: "/((?!api|_next).*)",
      has: [{ type: "query", key: "neon_auth_session_verifier" }],
    },
  ],
};
