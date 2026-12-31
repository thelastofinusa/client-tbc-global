"use client";

import { track } from "@vercel/analytics";
import { format, parseISO } from "date-fns";
import { CheckIcon, NotebookPenIcon, SearchIcon, XIcon } from "lucide-react";
import * as React from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import {
  approveMember,
  rejectMember,
  setMemberRole,
  setMemberStatus,
} from "~/lib/dashboard/actions";
import { ROLE_ITEMS, ROLE_META } from "~/lib/dashboard/roles";
import type {
  Member,
  MemberNote,
  MemberStatus,
  Role,
} from "~/lib/dashboard/types";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/avatar";
import { Button } from "../shadcn/button";
import { Input } from "../shadcn/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../shadcn/select";
import { Tabs, TabsList, TabsTrigger } from "../shadcn/tabs";
import { toast } from "../shadcn/toast";
import { MemberStatusBadge, RoleBadge } from "./badges";
import { MemberNotesDialog } from "./member-notes-dialog";

type Filter = "all" | MemberStatus;
type ActionResult = { ok: true } | { ok: false; error: string };
type ActionKind = "role" | "status" | "approve" | "decline" | "reject";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "suspended", label: "Suspended" },
  { value: "rejected", label: "Rejected" },
];

export function MembersTable({
  initialMembers,
  initialFilter = "all",
  viewerRole,
  initialNotes = {},
}: {
  initialMembers: Member[];
  initialFilter?: Filter;
  viewerRole?: Role;
  initialNotes?: Record<string, MemberNote[]>;
}) {
  const [members, setMembers] = React.useState<Member[]>(initialMembers);
  const [notesByMember, setNotesByMember] =
    React.useState<Record<string, MemberNote[]>>(initialNotes);
  const [notesMember, setNotesMember] = React.useState<Member | null>(null);
  const [draftRoles, setDraftRoles] = React.useState<Record<string, Role>>(
    () =>
      Object.fromEntries(initialMembers.map((m) => [m.id, m.role])) as Record<
        string,
        Role
      >,
  );
  const [savingAction, setSavingAction] = React.useState<{
    id: string;
    kind: ActionKind;
  } | null>(null);
  const [, startTransition] = React.useTransition();
  const [filter, setFilter] = React.useState<Filter>(initialFilter);
  const [query, setQuery] = React.useState("");
  const isSuperAdmin = viewerRole === "super_admin";
  const canManageNotes = viewerRole === "super_admin" || viewerRole === "admin";

  const persist = (
    memberId: string,
    kind: ActionKind,
    action: () => Promise<ActionResult | undefined>,
    options?: {
      onSuccess?: () => void;
      onError?: () => void;
    },
  ) => {
    setSavingAction({ id: memberId, kind });
    startTransition(async () => {
      try {
        const result = await action();
        if (result && !result.ok) {
          options?.onError?.();
          toast.add({
            type: "error",
            title: "Action blocked",
            description: result.error,
          });
          return;
        }
        options?.onSuccess?.();
      } catch (err) {
        options?.onError?.();
        toast.add({
          type: "error",
          title: "Something went wrong",
          description:
            err instanceof Error ? err.message : "Could not save changes.",
        });
      } finally {
        setSavingAction((current) =>
          current?.id === memberId && current.kind === kind ? null : current,
        );
      }
    });
  };

  const counts = React.useMemo(
    () => ({
      all: members.length,
      pending: members.filter((m) => m.status === "pending").length,
      approved: members.filter((m) => m.status === "approved").length,
      suspended: members.filter((m) => m.status === "suspended").length,
      rejected: members.filter((m) => m.status === "rejected").length,
    }),
    [members],
  );

  const visible = members.filter((m) => {
    if (filter !== "all" && m.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(q);
  });

  const update = (id: string, patch: Partial<Member>) =>
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );

  const setDraftRole = (id: string, role: Role) =>
    setDraftRoles((prev) => ({ ...prev, [id]: role }));

  const approve = (m: Member) => {
    if (!isSuperAdmin) return;
    const role = draftRoles[m.id] ?? m.role;
    const prevStatus = m.status;
    const prevRole = m.role;
    update(m.id, { status: "approved", role });
    persist(m.id, "approve", () => approveMember(m.email, role), {
      onError: () => {
        update(m.id, { status: prevStatus, role: prevRole });
        setDraftRole(m.id, prevRole);
      },
      onSuccess: () => {
        track("member_approved");
        toast.add({
          title: `${m.firstName} approved`,
          description: `Role confirmed: ${ROLE_META[role].label}.`,
        });
      },
    });
  };

  const reject = (m: Member) => {
    if (!isSuperAdmin) return;
    const reason = window.prompt("Reason for rejection (optional):");
    const prevStatus = m.status;
    const prevRole = m.role;
    update(m.id, { status: "rejected" });
    persist(m.id, "reject", () => rejectMember(m.email, reason || undefined), {
      onError: () => {
        update(m.id, { status: prevStatus, role: prevRole });
      },
      onSuccess: () => {
        track("member_rejected");
        toast.add({
          title: "Member rejected",
          description: m.email,
        });
      },
    });
  };

  const saveRole = (m: Member) => {
    if (!isSuperAdmin) return;
    const nextRole = draftRoles[m.id] ?? m.role;
    if (nextRole === m.role) return;
    const prevRole = m.role;
    update(m.id, { role: nextRole });
    persist(m.id, "role", () => setMemberRole(m.email, nextRole), {
      onError: () => {
        update(m.id, { role: prevRole });
        setDraftRole(m.id, prevRole);
      },
      onSuccess: () => {
        if (m.status !== "pending") {
          toast.add({
            title: "Role updated",
            description: `${m.firstName} is now ${ROLE_META[nextRole].label}.`,
          });
        }
      },
    });
  };

  const changeStatus = (m: Member, status: MemberStatus) => {
    if (!isSuperAdmin) return;
    const prevStatus = m.status;
    update(m.id, { status });
    persist(m.id, "status", () => setMemberStatus(m.email, status), {
      onError: () => update(m.id, { status: prevStatus }),
      onSuccess: () => {
        track(
          status === "suspended" ? "member_suspended" : "member_reinstated",
        );
        toast.add({
          title:
            status === "suspended" ? "Member suspended" : "Member reinstated",
          description: `${m.firstName} ${m.lastName}`,
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList variant="line" className="h-auto flex-wrap">
            {filters.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
                <span className="text-muted-foreground ml-1 text-[11px] tabular-nums">
                  {counts[f.value]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:max-w-xs">
          <SearchIcon
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email"
            aria-label="Search members"
            className="pl-9"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <Frame className="rounded-2xl">
          <FramePanel className="text-muted-foreground rounded-xl py-12 text-center text-sm">
            No members match this view.
          </FramePanel>
        </Frame>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((m) => {
            const selectedRole = draftRoles[m.id] ?? m.role;
            const hasRoleChange = selectedRole !== m.role;
            const activeKind =
              savingAction?.id === m.id ? savingAction.kind : null;
            const isSaving = activeKind !== null;
            const isSavingRole = activeKind === "role";
            const showSaveRole = hasRoleChange || isSavingRole;
            const roleLocked =
              m.status === "suspended" || m.status === "rejected";

            return (
              <Frame key={m.id} stacked className="flex flex-col rounded-2xl">
                <FramePanel className="flex flex-1 flex-col justify-between gap-4 rounded-xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="size-10 shrink-0">
                        <AvatarImage
                          src={m.imageUrl}
                          alt={`${m.firstName} ${m.lastName}`}
                        />
                        <AvatarFallback className="text-xs font-semibold">
                          {m.firstName[0]}
                          {m.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {m.firstName} {m.lastName}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {m.email}
                        </p>
                      </div>
                    </div>
                    <MemberStatusBadge status={m.status} />
                  </div>

                  <div className="border-border/70 grid grid-cols-3 gap-2 border-y py-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                        Requested
                      </span>
                      <RoleBadge role={m.requestedRole} />
                    </div>
                    <div className="space-y-1">
                      <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                        Attendance
                      </span>
                      <span className="text-sm font-medium tabular-nums">
                        {m.status === "pending" ? "—" : `${m.attendanceRate}%`}
                      </span>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                        Joined
                      </span>
                      <span className="tabular-nums">
                        {format(parseISO(m.joinedAt), "d MMM yyyy")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`role-${m.id}`}
                        className="text-muted-foreground block font-mono text-[10px] uppercase"
                      >
                        Assigned Role
                      </label>
                      {hasRoleChange && (
                        <button
                          type="button"
                          onClick={() => setDraftRole(m.id, m.role)}
                          disabled={isSaving}
                          className="text-muted-foreground hover:text-foreground text-[11px] underline-offset-2 hover:underline disabled:opacity-50"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    <div className="flex items-start gap-2">
                      <Select
                        items={ROLE_ITEMS}
                        value={selectedRole}
                        onValueChange={(value) => {
                          if (value) setDraftRole(m.id, value);
                        }}
                        disabled={roleLocked || isSaving}
                      >
                        <SelectTrigger
                          id={`role-${m.id}`}
                          size="sm"
                          className="flex-1"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLE_ITEMS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {canManageNotes && (
                        <Button
                          type="button"
                          variant="outline"
                          className="w-max"
                          onClick={() => setNotesMember(m)}
                        >
                          <NotebookPenIcon
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            Private notes ({(notesByMember[m.id] ?? []).length})
                          </span>
                        </Button>
                      )}
                    </div>
                  </div>
                </FramePanel>

                <FrameFooter className="flex flex-row items-center gap-2 px-5 py-3">
                  {m.status === "pending" && isSuperAdmin && (
                    <>
                      <Button
                        className="flex-1"
                        isLoading={activeKind === "approve"}
                        loadingTxt="Approving.."
                        disabled={isSaving}
                        onClick={() => approve(m)}
                      >
                        <CheckIcon />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        aria-label={`Reject ${m.firstName}`}
                        isLoading={activeKind === "reject"}
                        loadingTxt="Rejecting.."
                        disabled={isSaving}
                        onClick={() => reject(m)}
                      >
                        <XIcon />
                        Reject
                      </Button>
                    </>
                  )}
                  {m.status === "approved" && isSuperAdmin && (
                    <>
                      {showSaveRole && (
                        <Button
                          className="flex-1"
                          isLoading={isSavingRole}
                          loadingTxt="Saving.."
                          disabled={isSaving}
                          onClick={() => saveRole(m)}
                        >
                          Save role
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        className={showSaveRole ? "shrink-0" : "w-full"}
                        isLoading={activeKind === "status"}
                        loadingTxt="Suspending.."
                        disabled={isSaving}
                        onClick={() => changeStatus(m, "suspended")}
                      >
                        Suspend
                      </Button>
                    </>
                  )}
                  {m.status === "suspended" && isSuperAdmin && (
                    <Button
                      variant="outline"
                      className="w-full"
                      isLoading={activeKind === "status"}
                      loadingTxt="Reinstating.."
                      disabled={isSaving}
                      onClick={() => changeStatus(m, "approved")}
                    >
                      Reinstate
                    </Button>
                  )}
                  {m.status === "rejected" && isSuperAdmin && (
                    <Button
                      variant="outline"
                      className="w-full"
                      isLoading={activeKind === "approve"}
                      loadingTxt="Approving.."
                      disabled={isSaving}
                      onClick={() => approve(m)}
                    >
                      Approve
                    </Button>
                  )}
                </FrameFooter>
              </Frame>
            );
          })}
        </div>
      )}

      <MemberNotesDialog
        member={notesMember}
        notes={notesMember ? (notesByMember[notesMember.id] ?? []) : []}
        onClose={() => setNotesMember(null)}
        onNoteAdded={(note) =>
          setNotesByMember((prev) => ({
            ...prev,
            [note.memberId]: [note, ...(prev[note.memberId] ?? [])],
          }))
        }
      />
    </div>
  );
}
