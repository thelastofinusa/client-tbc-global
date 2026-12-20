import type { Metadata } from "next";
import { navItemsData } from "~/constants/navigation";
import { AboutHeroComponent } from "./_components/hero";
import { AboutPracticesComponent } from "./_components/practices";
import { AboutStoryComponent } from "./_components/story";
import { AboutValuesComponent } from "./_components/values";
import { AboutVisionComponent } from "./_components/vision";

const navItem = navItemsData("/about");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function About() {
  return (
    <div className="flex-1 overflow-x-clip">
      <AboutHeroComponent />
      <AboutVisionComponent />
      <AboutStoryComponent />
      <AboutValuesComponent />
      <AboutPracticesComponent />
    </div>
  );
}
