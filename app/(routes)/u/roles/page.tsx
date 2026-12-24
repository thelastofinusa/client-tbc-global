"use client";

import { ShieldCheckIcon } from "lucide-react";
import * as React from "react";
import { Button } from "~/components/shadcn/button";

const INITIAL_ROLES = [
  {
    id: "admin",
    name: "Pastor / Admin",
    description: "Full access to members, roles, CMS sync, events, and settings.",
    members: 2,
    permissions: ["Manage roles", "Manage members", "Edit events", "View analytics"],
  },
  {
    id: "leader",
    name: "Department Leader",
    description: "Manage teams, follow-up lists, and scheduled gatherings.",
    members: 6,
    permissions: ["Manage members", "Edit events", "View analytics"],
  },
  {
    id: "worship",
    name: "Worship Team",
    description: "View service schedules and coordinate rehearsals.",
    members: 14,
    permissions: ["View schedules", "Confirm attendance"],
  },
  {
    id: "media",
    name: "Media & Tech",
    description: "Access announcements, livestreams, and event assets.",
    members: 8,
    permissions: ["View schedules", "Manage media"],
  },
  {
    id: "member",
    name: "Member",
    description: "Standard access to profile, service times, and event registration.",
    members: 120,
    permissions: ["View schedules", "Register for events"],
  },
];

export default function RolesPage() {
  const [selectedId, setSelectedId] = React.useState(INITIAL_ROLES[0].id);
  const selected = INITIAL_ROLES.find((r) => r.id === selectedId) ?? INITIAL_ROLES[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary font-mono text-xs font-bold tracking-[0.2em] uppercase">
            Access Control
          </p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            Roles & Permissions
          </h1>
        </div>
        <Button size="sm" variant="red">
          New Role
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col gap-3">
          {INITIAL_ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelectedId(role.id)}
              className={`brutal-card brutal-card-xs cursor-pointer p-4 text-left transition-colors ${
                role.id === selectedId ? "bg-navy text-white" : "hover:bg-secondary"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-lg font-extrabold">{role.name}</span>
                <span
                  className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold ${
                    role.id === selectedId
                      ? "bg-white/15 text-white"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {role.members} members
                </span>
              </div>
              <p
                className={`mt-1 text-xs ${
                  role.id === selectedId ? "text-white/75" : "text-muted-foreground"
                }`}
              >
                {role.description}
              </p>
            </button>
          ))}
        </div>

        <div className="brutal-card brutal-card-sm flex flex-col gap-5 p-6">
          <div className="flex items-center gap-3">
            <span className="bg-primary/10 text-primary grid size-10 place-items-center rounded-sm">
              <ShieldCheckIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-extrabold">{selected.name}</h2>
              <p className="text-muted-foreground text-xs">{selected.description}</p>
            </div>
          </div>

          <div className="border-border border-t pt-4">
            <p className="text-muted-foreground font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
              Granted Permissions
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.permissions.map((perm) => (
                <span
                  key={perm}
                  className="border-border bg-secondary rounded-sm border px-2.5 py-1 text-xs font-medium"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
