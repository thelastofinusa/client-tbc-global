import { Suspense } from "react";
import { AuthStateProvider } from "~/components/providers/auth-state";
import { getUser } from "~/lib/auth/server";
import { Footer } from "./_components/footer";
import { Header } from "./_components/header";

async function HeaderWithAuth() {
  const user = await getUser();
  console.log("user role:", user?.role);
  const canAccess = user?.role === "admin" || user?.role === "super_admin";

  return (
    <AuthStateProvider signedIn={Boolean(user)}>
      <Header canAccessStudio={Boolean(canAccess)} />
    </AuthStateProvider>
  );
}

export default function LandingLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <>
      <Suspense
        fallback={
          <AuthStateProvider signedIn={false}>
            <Header />
          </AuthStateProvider>
        }
      >
        <HeaderWithAuth />
      </Suspense>

      <main className="flex-1">{props.children}</main>
      <Footer />
    </>
  );
}
