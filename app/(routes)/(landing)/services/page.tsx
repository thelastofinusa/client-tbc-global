import { ArrowUpRightIcon } from "lucide-react";
import React from "react";
import { QuickHero } from "../_components/quick-hero";
import { Expressions } from "./_components/expressions";
import { FindUs } from "./_components/find-us";
import { ServiceTime } from "./_components/service-time";

export default function Services() {
  return (
    <div className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow="Services & Expressions"
        title="One house, many expressions."
        description="Gather with us in Kudenda, Kaduna every week, then step into the expressions where the culture of the house is lived out: Christ, the Word, prayer, fellowship, commitment, service and growth."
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
      <ServiceTime />
      <Expressions />
      <FindUs />
    </div>
  );
}
