/**
 * Idempotent Sanity content seed for Living Flames.
 *
 * Usage:
 *   SANITY_API_WRITE_TOKEN=... bun run scripts/seed-sanity-content.ts
 *
 * Required .env.local vars:
 *   NEXT_PUBLIC_SANITY_PROJECT_ID
 *   NEXT_PUBLIC_SANITY_DATASET
 */
import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !dataset || !token) {
  throw new Error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, or SANITY_API_WRITE_TOKEN.",
  );
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-21",
  token,
  useCdn: false,
});

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function findId(query: string, params: Record<string, unknown>) {
  return client.fetch<string | null>(`${query}[0]._id`, params);
}

const categories = [
  {
    title: "Infrastructure",
    description: "Buildings, facilities, and lasting ministry infrastructure.",
  },
  {
    title: "Outreach",
    description: "Community care, relief, and evangelism initiatives.",
  },
  {
    title: "Education",
    description: "Schools, training, and discipleship programs.",
  },
  {
    title: "Missions",
    description: "Church planting and missions support.",
  },
];

const partnershipTracks = [
  {
    name: "Monthly Partner",
    tagline: "Steady, ongoing commitment",
    description:
      "Provide dependable monthly backing for weekly gatherings, ministry operations, and ongoing care in Kudenda.",
    perks: [
      "Consistent support for weekly services",
      "Quarterly partnership & impact updates",
      "Prayer covering for our leadership & team",
    ],
    order: 1,
  },
  {
    name: "Project & Outreach Partner",
    tagline: "Targeted community impact",
    description:
      "Direct your support toward specific outreach drives, relief packages, or facility and media readiness projects.",
    perks: [
      "Focused backing for active initiatives",
      "Milestone progress reports from the field",
      "Option to join outreach days in person",
    ],
    order: 2,
  },
  {
    name: "Volunteer & Team Partner",
    tagline: "Time, skills & presence",
    description:
      "Serve alongside our team at our weekly gatherings, outreach days and community initiatives.",
    perks: [
      "Hands-on involvement in local ministry",
      "Onboarding with team leads",
      "Flexible scheduling across our weekly gatherings",
    ],
    order: 3,
  },
];

const socials = [
  {
    platform: "Instagram",
    url: "https://www.instagram.com/theburningchurchglobal",
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/share/1AFP71NZuo/",
  },
  {
    platform: "YouTube",
    url: "https://www.youtube.com/@TheBurningChurchGlobal",
  },
  {
    platform: "X",
    url: "https://x.com/theburningchurch",
  },
  {
    platform: "TikTok",
    url: "https://www.tiktok.com/@theburningchurchglobal",
  },
];

async function ensureCategories() {
  for (const category of categories) {
    const slug = slugify(category.title);
    const existingId = await findId(
      `*[_type == "projectCategory" && slug.current == $slug]`,
      { slug },
    );
    if (existingId) {
      await client.patch(existingId).set({ title: category.title }).commit();
      console.log(`Category exists: ${category.title}`);
      continue;
    }
    await client.createIfNotExists({
      _id: `seed-project-category-${slug}`,
      _type: "projectCategory",
      ...category,
      slug: { _type: "slug", current: slug },
    });
    console.log(`Created category: ${category.title}`);
  }
}

async function ensurePartnershipTracks() {
  for (const track of partnershipTracks) {
    const slug = slugify(track.name);
    const existingId = await findId(
      `*[_type == "partnershipTrack" && (name == $name || id.current == $slug)]`,
      { name: track.name, slug },
    );
    if (existingId) {
      console.log(`Partnership track exists: ${track.name}`);
      continue;
    }
    await client.createIfNotExists({
      _id: `seed-partnership-track-${slug}`,
      _type: "partnershipTrack",
      ...track,
      id: { _type: "slug", current: slug },
    });
    console.log(`Created partnership track: ${track.name}`);
  }
}

async function ensureSocials() {
  for (const social of socials) {
    const existingId = await findId(
      `*[_type == "social" && platform == $platform]`,
      { platform: social.platform },
    );
    if (existingId) {
      await client.patch(existingId).set({ isActive: true }).commit();
      console.log(`Social exists: ${social.platform}`);
      continue;
    }
    await client.createIfNotExists({
      _id: `seed-social-${slugify(social.platform)}`,
      _type: "social",
      platform: social.platform,
      url: social.url,
      isActive: true,
    });
    console.log(`Created social: ${social.platform}`);
  }
}

async function ensureSaturdayService() {
  const fields = {
    title: "Saturday Service",
    slug: { _type: "slug", current: "saturday-service" },
    weekday: "saturday",
    startTime: "14:00",
    endTime: "16:30",
    featured: true,
    attendanceEnabled: true,
    isActive: true,
    order: 1,
    description:
      "A vibrant corporate gathering for worship, the Word, prayer, and fellowship for the whole family.",
    location: {
      name: "Kudenda, Kaduna",
      mapProvider: "google-maps",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477",
    },
  } as const;

  const existingId = await findId(
    `*[_type == "service" && slug.current == "saturday-service"]`,
    {},
  );
  if (existingId) {
    await client.patch(existingId).set(fields).commit();
    console.log("Updated Saturday Service");
    return;
  }

  const expressionId = await findId(
    `*[_type == "expression" && slug.current == "weekly-service"]`,
    {},
  );
  await client.createIfNotExists({
    _id: "seed-service-saturday-service",
    _type: "service",
    ...fields,
    ...(expressionId
      ? { expression: { _type: "reference", _ref: expressionId } }
      : {}),
  });
  console.log("Created Saturday Service");
}

async function ensureProject() {
  const projectIdValue = await findId(
    `*[_type == "project" && slug.current == "project-mount-zion"]`,
    {},
  );

  if (!projectIdValue) {
    const categoryId = await findId(
      `*[_type == "projectCategory" && slug.current == "infrastructure"]`,
      {},
    );
    const categoryBanner = await findId(
      `*[_type == "projectCategory" && slug.current == "worship-centre"]`,
      {},
    );
    const targetCategory = categoryBanner ?? categoryId;
    if (!targetCategory) {
      throw new Error("Cannot seed project without a project category.");
    }
    await client.createIfNotExists({
      _id: "seed-project-project-mount-zion",
      _type: "project",
      code: "PRJ-YYUTR6",
      title: "Project Mount Zion",
      slug: { _type: "slug", current: "project-mount-zion" },
      category: { _type: "reference", _ref: targetCategory },
      status: "active",
      summary:
        "A faith-driven initiative to establish a permanent worship and discipleship centre in Kudenda, Kaduna State, Nigeria.",
      location: {
        name: "Kudenda, Kaduna",
        mapProvider: "google-maps",
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477",
      },
      timeline: { startDate: "2025-11-16", endDate: "2027-01-16" },
      about: [
        {
          _type: "block",
          _key: "mount-zion-about-1",
          style: "normal",
          markDefs: [],
          children: [
            {
              _type: "span",
              _key: "mount-zion-about-span-1",
              marks: [],
              text: "Project Mount Zion is the construction of a permanent worship and discipleship centre by The Burning Church Global in Kudenda, Kaduna State, Nigeria.",
            },
          ],
        },
      ],
      purpose: {
        heading:
          "Building a Home for Worship, Discipleship and Generational Transformation",
        description:
          "Beyond providing a physical gathering space, Project Mount Zion is a long-term commitment to transforming lives and developing godly leaders.",
        objectives: [
          "Establish a permanent worship centre",
          "Promote biblical discipleship",
          "Reach the next generation",
        ],
      },
      progress: {
        percentage: 40,
        milestones: [
          {
            _key: "ms-site",
            label: "Site & Structural Works",
            completed: true,
          },
          {
            _key: "ms-roof",
            label: "Roofing & Building Shell",
            completed: true,
          },
          { _key: "ms-floor", label: "Flooring & Plumbing", completed: true },
          {
            _key: "ms-electric",
            label: "Electrical & Interior Finishing",
            completed: false,
          },
          {
            _key: "ms-equip",
            label: "Equipping & Commissioning",
            completed: false,
          },
        ],
      },
    });
    console.log("Created Project Mount Zion");
    return;
  }

  // Funding/supporter totals live in Neon (`supporter_payments`), never Sanity.
  await client
    .patch(projectIdValue)
    .unset([
      "progress.raisedAmount",
      "progress.goalAmount",
      "progress.supportersCount",
    ])
    .commit();
  console.log("Cleaned monetary/supporter fields from Project Mount Zion");
}

async function verify() {
  const counts = await client.fetch<{
    services: number;
    saturdayServices: number;
    categories: number;
    tracks: number;
    socials: number;
    projects: number;
    projectsWithBanner: number;
    projectsWithMoney: number;
  }>(`{
    "services": count(*[_type == "service"]),
    "saturdayServices": count(*[_type == "service" && slug.current == "saturday-service"]),
    "categories": count(*[_type == "projectCategory"]),
    "tracks": count(*[_type == "partnershipTrack"]),
    "socials": count(*[_type == "social" && isActive == true]),
    "projects": count(*[_type == "project"]),
    "projectsWithBanner": count(*[_type == "project" && defined(bannerImage.asset)]),
    "projectsWithMoney": count(*[_type == "project" && (defined(progress.raisedAmount) || defined(progress.goalAmount) || defined(progress.supportersCount))])
  }`);

  console.log("Sanity content summary:", counts);

  if (counts.saturdayServices !== 1) {
    throw new Error("Expected exactly one Saturday Service.");
  }
  if (counts.categories < 3) {
    throw new Error("Expected at least 3 project categories.");
  }
  if (counts.tracks < 2) {
    throw new Error("Expected at least 2 partnership tracks.");
  }
  if (counts.socials < 5) {
    throw new Error("Expected at least 5 active social links.");
  }
  if (counts.projects < 1 || counts.projectsWithBanner < 1) {
    throw new Error("Expected at least 1 project with a banner image.");
  }
  if (counts.projectsWithMoney > 0) {
    throw new Error(
      "Sanity projects must not define raisedAmount, goalAmount, or supportersCount.",
    );
  }
  if (counts.services !== 1) {
    console.warn(
      `Warning: found ${counts.services} service documents. Only the Saturday Service should exist.`,
    );
  }
}

await ensureSaturdayService();
await ensureCategories();
await ensurePartnershipTracks();
await ensureSocials();
await ensureProject();
await verify();
