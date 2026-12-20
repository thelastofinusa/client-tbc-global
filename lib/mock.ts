export interface ServiceGathering {
  id: string;
  name: string;
  weekday?: string;
  day?: string;
  kind: string;
  time: string;
  location: string;
  featured?: boolean;
}

export const dummyServices: ServiceGathering[] = [
  {
    id: "sunday-celebration",
    name: "Sunday Celebration Service",
    weekday: "Sunday",
    kind: "Worship",
    time: "9:00 AM WAT",
    location: "Main Sanctuary, Kudenda, Kaduna",
    featured: true,
  },
  {
    id: "midweek-fire-altar",
    name: "Midweek Word & Prayer",
    weekday: "Wednesday",
    kind: "Prayer",
    time: "5:30 PM WAT",
    location: "Chapel Hall, Kudenda, Kaduna",
  },
  {
    id: "youth-ignite",
    name: "Ignite Youth Fellowship",
    day: "Friday",
    kind: "Youth",
    time: "4:30 PM WAT",
    location: "Youth Lounge, Kudenda, Kaduna",
  },
  {
    id: "home-cells",
    name: "Neighborhood House Cells",
    weekday: "Saturday",
    kind: "Community",
    time: "10:00 AM WAT",
    location: "Across Kaduna Metro",
  },
];

export async function getServices(): Promise<ServiceGathering[]> {
  return dummyServices;
}
