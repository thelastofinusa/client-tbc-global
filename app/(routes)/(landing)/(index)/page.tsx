import { BeliefsHeroComponent } from "./_components/beliefs";
import { HomeHeroComponent } from "./_components/hero";
import { ImpactHeroComponent } from "./_components/impact";
import { InvolvedHeroComponent } from "./_components/involve";
import { ServicesHeroComponent } from "./_components/services";

export default function Home() {
  return (
    <div className="flex-1 divide-y overflow-x-clip">
      <HomeHeroComponent />
      <ImpactHeroComponent />
      <BeliefsHeroComponent />
      <ServicesHeroComponent />
      <InvolvedHeroComponent />
    </div>
  );
}
