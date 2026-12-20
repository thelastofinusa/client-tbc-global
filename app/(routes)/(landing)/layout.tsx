import type React from "react";
import { Suspense } from "react";
import { AuthStateProvider } from "~/components/providers/auth-state";
import { getUser } from "~/lib/auth/server";
import { Footer } from "./_components/footer";
import { Header } from "./_components/header";

async function AuthBoundary({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return <AuthStateProvider signedIn={Boolean(user)}>{children}</AuthStateProvider>;
}

export default function LandingLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <Suspense
      fallback={
        <AuthStateProvider signedIn={false}>
          <Header />
          <main className="flex-1">{props.children}</main>
          <Footer />
        </AuthStateProvider>
      }
    >
      <AuthBoundary>
        <Header />
        <main className="flex-1">{props.children}</main>
        <Footer />
      </AuthBoundary>
    </Suspense>
  );
}
