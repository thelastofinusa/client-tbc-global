import { querySiteSettings } from "~/sanity/queries/siteSettings.query";
import { BeliefsHeroComponent } from "./_components/beliefs";
import { HomeHeroComponent } from "./_components/hero";
import { ImpactHeroComponent } from "./_components/impact";
import { InvolvedHeroComponent } from "./_components/involve";
import { ServicesHeroComponent } from "./_components/services";

export default async function Home() {
  const settings = await querySiteSettings();
  return (
    <div className="flex-1 divide-y overflow-x-clip">
      <HomeHeroComponent siteSettings={settings} />
      <ImpactHeroComponent />
      <BeliefsHeroComponent />
      <ServicesHeroComponent />
      <InvolvedHeroComponent />
    </div>
  );
}
