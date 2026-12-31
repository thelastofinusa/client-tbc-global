export type Role = "super_admin" | "admin" | "usher" | "media" | "attendee";

export type MemberStatus = "pending" | "approved" | "rejected" | "suspended";

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  imageUrl?: string;
  /** Everyone registers as an attendee now, so this always equals `role`. Kept for older components. */
  requestedRole: Role;
  status: MemberStatus;
  joinedAt: string; // ISO date
  approvedAt: string | null; // ISO timestamp
  /** 0–100, share of closed sessions in the last 8 weeks (after approval) they were present at. */
  attendanceRate: number;
  lastAttended: string | null; // ISO date
}

export type MemberNoteKind = "general" | "follow_up";

export interface MemberNote {
  id: string;
  memberId: string;
  authorId: string | null;
  authorName: string;
  authorEmail: string | null;
  kind: MemberNoteKind;
  sessionId: string | null;
  body: string;
  createdAt: string;
}

export interface ChurchService {
  id: string;
  name: string;
  kind: "weekly" | "special";
  day: string;
  time: string;
  location: string;
  expected: number;
  attendanceEnabled: boolean;
  weekday?: string;
  startTime?: string;
  endTime?: string;
}

export type SupporterType = "partner" | "sponsor";
export type SupporterPlan = "weekly" | "monthly" | "one_time";
export type SupporterStatus =
  | "pledged"
  | "confirmed"
  | "declined"
  | "cancelled";

export interface Supporter {
  id: string;
  type: SupporterType;
  name: string;
  email: string;
  phone?: string;
  plan: SupporterPlan;
  projectTitle?: string;
  referenceCode: string;
  status: SupporterStatus;
  intendedAmountKobo: number | null;
  /** Sum of recorded payments, in kobo. */
  totalPaidKobo: number;
  anonymous: boolean;
  message?: string;
  submittedAt: string; // ISO timestamp
  supportingSince: string | null;
}

/** @deprecated use Supporter */
export type Submission = Supporter;
/** @deprecated use SupporterStatus */
export type SubmissionStatus = SupporterStatus;

export interface Event {
  id: string;
  title: string;
  slug: string;
  summary: string;
  expression: string | null;
  startsAt: string; // ISO timestamp
  endsAt: string; // ISO timestamp
  venue: string;
  location: { name?: string; mapProvider?: string; mapUrl?: string } | null;
  registrationEnabled: boolean;
  registrationClosesAt: string | null;
  capacity: number | null;
  about: string[] | null;
  bannerImage: { url?: string; alt?: string } | null;
  featured: boolean;
  isCancelled: boolean;
  createdAt: string;
  updatedAt: string;
  registeredCount?: number;
  capacityReached?: boolean;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  weekday: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: { name?: string; mapProvider?: string; mapUrl?: string } | null;
  featured: boolean;
  attendanceEnabled: boolean;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/** What an usher may see: names only, no contact details. */
export interface SessionRosterEntry {
  id: string;
  name: string;
  isVisitor: boolean;
  status: "present" | "excused";
  method: "scan" | "manual" | "ticket";
  at: number;
}
