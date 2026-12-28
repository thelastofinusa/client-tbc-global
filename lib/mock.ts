export type EventItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  expression?: { title: string; slug: string };
  startsAt: string; // ISO datetime, Africa/Lagos (+01:00)
  endsAt: string;
  venue: string;
  registrationEnabled: boolean;
  registrationClosesAt?: string;
  about?: string[];
  capacity?: number;
  spotsLeft?: number; // dummy. Later computed from Neon registrations
  featured?: boolean;
  isCancelled?: boolean;
};

// Dummy data. Replace with Sanity later.
export const mockEvents: EventItem[] = [
  {
    id: "evt-3-nights-of-mercy",
    slug: "3-nights-of-mercy",
    title: "3 Nights of Mercy",
    summary: "Three consecutive nights of worship, the Word and prayer.",
    expression: { title: "3 Nights of Mercy", slug: "3-nights-of-mercy" },
    startsAt: "2027-01-16T18:00:00+01:00",
    endsAt: "2027-01-18T20:30:00+01:00",
    venue: "Kudenda, Kaduna",
    registrationEnabled: true,
    registrationClosesAt: "2027-01-15T18:00:00+01:00",
    about: [
      "Financial pressure keeps too many bright, determined students out of the classroom each term—often forcing families to choose between basic household needs and a child’s future. The Scholars Drive steps in early before those gaps become permanent, covering essential school fees, textbooks, writing materials, and uniforms so students can walk into class prepared and stay enrolled without interruption.",
      "Beyond financial support, we believe lasting progress requires steady mentorship and a community that refuses to let any student fall behind. Each Saturday, our education team hosts guided reading clubs, homework clinics, and exam-prep sessions designed to strengthen core subjects and build real academic confidence. Throughout the year, volunteers also check in with parents and teachers to track attendance, celebrate milestones, and step in quickly whenever a student needs extra help.",
      "By combining practical relief with consistent encouragement, The Scholars Drive gives young learners more than a seat in a classroom—it gives them the stability, tools, and belief they need to finish school strong and pursue their goals.",
    ],
    capacity: 300,
    spotsLeft: 212,
    featured: true,
  },
  {
    id: "evt-school-invasion",
    slug: "school-invasion-programme",
    title: "School Invasion Programme",
    summary:
      "Taking the message of Christ into schools through an outreach day.",
    expression: {
      title: "School Invasion Programme",
      slug: "school-invasion-programme",
    },
    startsAt: "2027-02-12T09:00:00+01:00",
    endsAt: "2027-02-12T13:00:00+01:00",
    venue: "Participating schools, Kaduna",
    about: [
      "Financial pressure keeps too many bright, determined students out of the classroom each term—often forcing families to choose between basic household needs and a child’s future. The Scholars Drive steps in early before those gaps become permanent, covering essential school fees, textbooks, writing materials, and uniforms so students can walk into class prepared and stay enrolled without interruption.",
      "Beyond financial support, we believe lasting progress requires steady mentorship and a community that refuses to let any student fall behind. Each Saturday, our education team hosts guided reading clubs, homework clinics, and exam-prep sessions designed to strengthen core subjects and build real academic confidence. Throughout the year, volunteers also check in with parents and teachers to track attendance, celebrate milestones, and step in quickly whenever a student needs extra help.",
      "By combining practical relief with consistent encouragement, The Scholars Drive gives young learners more than a seat in a classroom—it gives them the stability, tools, and belief they need to finish school strong and pursue their goals.",
    ],
    registrationEnabled: false,
  },
  {
    id: "evt-ityac",
    slug: "ityac",
    title: "ITYAC",
    summary: "A two-day conference for teenagers and young adults.",
    expression: { title: "ITYAC", slug: "ityac" },
    startsAt: "2027-03-20T09:00:00+01:00",
    endsAt: "2027-03-21T16:00:00+01:00",
    venue: "Kudenda, Kaduna",
    registrationEnabled: true,
    registrationClosesAt: "2027-03-19T18:00:00+01:00",
    about: [
      "Financial pressure keeps too many bright, determined students out of the classroom each term—often forcing families to choose between basic household needs and a child’s future. The Scholars Drive steps in early before those gaps become permanent, covering essential school fees, textbooks, writing materials, and uniforms so students can walk into class prepared and stay enrolled without interruption.",
      "Beyond financial support, we believe lasting progress requires steady mentorship and a community that refuses to let any student fall behind. Each Saturday, our education team hosts guided reading clubs, homework clinics, and exam-prep sessions designed to strengthen core subjects and build real academic confidence. Throughout the year, volunteers also check in with parents and teachers to track attendance, celebrate milestones, and step in quickly whenever a student needs extra help.",
      "By combining practical relief with consistent encouragement, The Scholars Drive gives young learners more than a seat in a classroom—it gives them the stability, tools, and belief they need to finish school strong and pursue their goals.",
    ],
    capacity: 200,
    spotsLeft: 200,
  },
];
