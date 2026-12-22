import { Suspense } from "react";
import { getLimitedServices } from "~/sanity/data/services.data";
import { BeliefsHeroComponent } from "./_components/beliefs";
import { HomeHeroComponent } from "./_components/hero";
import { ImpactHeroComponent } from "./_components/impact";
import { InvolvedHeroComponent } from "./_components/involve";
import { ServicesHeroComponent } from "./_components/services";

async function ServicesSection() {
  const services = await getLimitedServices(5);
  return <ServicesHeroComponent services={services} />;
}

export default function Home() {
  return (
    <div className="flex-1 overflow-x-clip">
      <HomeHeroComponent />
      <ImpactHeroComponent />
      <BeliefsHeroComponent />
      <Suspense fallback={null}>
        <ServicesSection />
      </Suspense>
      <InvolvedHeroComponent />
    </div>
  );
}
