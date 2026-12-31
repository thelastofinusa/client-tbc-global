import { Suspense } from "react";
import { AuthStateProvider } from "~/components/providers/auth-state";
import { getDashboardViewer } from "~/lib/dashboard/access";
import { queryAllSocials } from "~/sanity/queries/socials.query";
import { Footer } from "./_components/footer";
import { Header } from "./_components/header";

async function HeaderWithAuth() {
  const viewer = await getDashboardViewer();
  const canAccess = viewer
    ? viewer.baseRole === "admin" || viewer.baseRole === "super_admin"
    : false;

  return (
    <AuthStateProvider signedIn={Boolean(viewer)}>
      <Header canAccessStudio={canAccess} />
    </AuthStateProvider>
  );
}

async function FooterWithAuth() {
  const [viewer, socials] = await Promise.all([
    getDashboardViewer(),
    queryAllSocials({ onlyActive: true }),
  ]);

  const canAccess = viewer
    ? viewer.baseRole === "admin" || viewer.baseRole === "super_admin"
    : false;

  return (
    <AuthStateProvider signedIn={Boolean(viewer)}>
      <Footer canAccessStudio={canAccess} socials={socials} />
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

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {props.children}
      </main>

      <Suspense
        fallback={
          <AuthStateProvider signedIn={false}>
            <Footer />
          </AuthStateProvider>
        }
      >
        <FooterWithAuth />
      </Suspense>
    </>
  );
}
