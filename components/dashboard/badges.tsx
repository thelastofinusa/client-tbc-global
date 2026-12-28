import { cn } from "cn";
import { ROLE_META } from "~/lib/dashboard/roles";
import type {
  MemberStatus,
  Role,
  SupporterStatus,
} from "~/lib/dashboard/types";
import { Badge } from "../shadcn/badge";

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge variant="ghost" className={cn("px-2", ROLE_META[role].tone)}>
      {ROLE_META[role].label}
    </Badge>
  );
}

const memberStatus: Record<
  MemberStatus,
  { label: string; variant: "present" | "missed" | "tag" }
> = {
  approved: { label: "Approved", variant: "present" },
  rejected: { label: "Rejected", variant: "missed" },
  suspended: { label: "Suspended", variant: "missed" },
  pending: { label: "Pending", variant: "tag" },
};

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const { label, variant } = memberStatus[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export const submissionStatusLabel: Record<SupporterStatus, string> = {
  pledged: "Pledged",
  confirmed: "Confirmed",
  declined: "Declined",
  cancelled: "Cancelled",
};

const submissionVariant: Record<
  SupporterStatus,
  "present" | "missed" | "tag" | "tag-red"
> = {
  pledged: "tag",
  confirmed: "present",
  declined: "missed",
  cancelled: "tag-red",
};

export function SubmissionStatusBadge({ status }: { status: SupporterStatus }) {
  return (
    <Badge variant={submissionVariant[status]}>
      {submissionStatusLabel[status]}
    </Badge>
  );
}
