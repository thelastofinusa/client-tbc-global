import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { navItemsData } from "~/constants/navigation";
import { getAllServices } from "~/sanity/data/services.data";
import { QuickHero } from "../_components/quick-hero";
import { Expressions } from "./_components/expressions";
import { FindUs } from "./_components/find-us";
import { ServiceTime } from "./_components/service-time";

const navItem = navItemsData("/services");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function ServicesScheduleSection() {
  await connection();
  const services = await getAllServices();
  return <ServiceTime services={services} />;
}

export default function Services() {
  return (
    <div className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow="Services & Expressions"
        title="One house, many expressions."
        description="Gather with us in Kudenda, Kaduna every week to live out the culture of the house: Christ, the Word, prayer, fellowship, service, and growth."
        primaryAction={{
          label: "See the schedule",
          href: "#services",
          variant: "red",
          icon: <ArrowUpRightIcon />,
        }}
        secondaryAction={{
          label: "Join the family",
          href: "/sign-up",
          variant: "outline",
        }}
      />
      <Suspense fallback={null}>
        <ServicesScheduleSection />
      </Suspense>
      <Expressions />
      <FindUs />
    </div>
  );
}
