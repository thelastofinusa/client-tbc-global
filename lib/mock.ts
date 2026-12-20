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

/**
 * Shapes for projects. The content itself lives in Sanity (see
 * sanity/schemas/project.schema.ts); sponsor counts come from Neon.
 * Fetch with getProjects() / getProjectBySlug() in ~/lib/data/projects.
 */

/** "All" plus the names of your Project Filters in Sanity. */
export type ProjectCategory = string;

export interface ProjectMilestone {
  label: string;
  completed: boolean;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectItem {
  slug: string;
  code: string;
  title: string;
  category: string;
  status: "Active" | "In Progress" | "Ongoing" | "Completed";
  location: string;
  timeline: string;
  /** Empty string when no banner image has been uploaded yet. */
  bannerImage: string;
  /** Small square version for cards. */
  bannerThumb: string;
  bannerAlt: string;
  summary: string;
  about: string[];
  purpose: {
    heading: string;
    description: string;
    objectives: string[];
  };
  progress: {
    percentage: number;
    raisedLabel: string;
    goalLabel: string;
    supportersCount: number;
    milestones: ProjectMilestone[];
  };
  gallery: ProjectGalleryItem[];
}

export const mockProjectCategories: string[] = ["Outreach", "Youth", "Education", "Infrastructure"];

export const mockProjects: ProjectItem[] = [
  {
    slug: "kudenda-community-food-bank",
    code: "TBC-01",
    title: "Kudenda Community Food Bank",
    category: "Outreach",
    status: "Active",
    location: "Kudenda, Kaduna",
    timeline: "Q1 2026 – Ongoing",
    bannerImage: "/belief.avif",
    bannerThumb: "/belief.avif",
    bannerAlt: "Volunteers packing food boxes for families in Kudenda",
    summary:
      "Monthly staple food packs delivered directly to widows, elderly neighbours, and low-income households across Kudenda.",
    about: [
      "What started as a handful of pantry bags after Sunday service has grown into a consistent monthly distribution network serving families across Kudenda.",
      "Every box includes rice, beans, cooking oil, and essential household supplies, packed and delivered by church volunteers who know each neighbourhood personally.",
    ],
    purpose: {
      heading: "Making sure no neighbour goes unseen",
      description:
        "We believe practical care is one of the clearest ways to live out the gospel in our immediate community.",
      objectives: [
        "Reach 120 households every month with essential food supplies",
        "Maintain a rapid-response reserve for families facing sudden hardship",
        "Partner with local farmers and traders in Kaduna for fair-cost sourcing",
      ],
    },
    progress: {
      percentage: 78,
      raisedLabel: "₦3.9M",
      goalLabel: "₦5.0M",
      supportersCount: 64,
      milestones: [
        { label: "Storage unit secured", completed: true },
        { label: "First 50 families onboarded", completed: true },
        { label: "Volunteer delivery routes mapped", completed: true },
        { label: "Cold-chain & dry-goods shelving", completed: false },
      ],
    },
    gallery: [
      {
        src: "/belief.avif",
        alt: "Community table prepared for outreach volunteers",
        caption: "Saturday morning packing session before distribution",
      },
    ],
  },
  {
    slug: "back-to-school-scholars-drive",
    code: "TBC-02",
    title: "Back-to-School Scholars Drive",
    category: "Education",
    status: "In Progress",
    location: "Kudenda & Kakuri, Kaduna",
    timeline: "Sep 2026 – Aug 2027",
    bannerImage: "",
    bannerThumb: "",
    bannerAlt: "School supplies and notebooks arranged for students",
    summary:
      "Tuition assistance, uniforms, textbooks, and weekend tutoring for primary and secondary school students.",
    about: [
      "Financial pressure keeps too many bright students out of the classroom each term. The Scholars Drive steps in early with fees, books, and uniforms.",
      "Beyond funding, our education team runs Saturday reading and exam-prep sessions to help students stay confident all year.",
    ],
    purpose: {
      heading: "Investing in the next generation",
      description:
        "Equipping children with education and mentorship opens doors for entire families and strengthens Kudenda’s future.",
      objectives: [
        "Sponsor full-year tuition and books for 45 students",
        "Host bi-weekly Saturday literacy and STEM tutoring clinics",
        "Distribute 200 complete back-to-school supply kits",
      ],
    },
    progress: {
      percentage: 54,
      raisedLabel: "₦2.7M",
      goalLabel: "₦5.0M",
      supportersCount: 39,
      milestones: [
        { label: "Partner schools confirmed", completed: true },
        { label: "First-term tuition disbursed", completed: true },
        { label: "Uniform & textbook distribution", completed: false },
        { label: "Second-term renewal pool", completed: false },
      ],
    },
    gallery: [],
  },
  {
    slug: "youth-creative-skills-hub",
    code: "TBC-03",
    title: "Youth Creative & Skills Hub",
    category: "Youth",
    status: "Ongoing",
    location: "The Burning Church, Kudenda",
    timeline: "2026 – 2027",
    bannerImage: "",
    bannerThumb: "",
    bannerAlt: "Young adults collaborating on laptops and creative tools",
    summary:
      "A practical weekend lab equipping young people with digital skills, media production, design, and small-business mentorship.",
    about: [
      "Our city is full of talented young adults who just need access to equipment, structured training, and honest mentorship.",
      "The hub runs cohort-based workshops in graphic design, video editing, web development, and everyday entrepreneurship.",
    ],
    purpose: {
      heading: "Purpose in every young person",
      description:
        "We want young people to discover their gifts early and build sustainable careers right here in Kaduna.",
      objectives: [
        "Graduate 60 trainees across three annual cohorts",
        "Equip a shared workspace with 10 laptops and studio gear",
        "Pair every graduate with a working mentor for 6 months",
      ],
    },
    progress: {
      percentage: 62,
      raisedLabel: "₦3.1M",
      goalLabel: "₦5.0M",
      supportersCount: 51,
      milestones: [
        { label: "Curriculum finalized", completed: true },
        { label: "Room renovation completed", completed: true },
        { label: "Initial 6 laptops purchased", completed: true },
        { label: "Solar backup installation", completed: false },
      ],
    },
    gallery: [],
  },
];
