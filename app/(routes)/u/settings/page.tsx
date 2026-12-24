/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import * as React from "react";
import { Button } from "~/components/shadcn/button";
import { toast } from "~/components/shadcn/toast";
import { authClient } from "~/lib/auth/client";

export default function SettingsPage() {
  const { data: session, refetch } = authClient.useSession();
  const [name, setName] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
  }, [session?.user?.name]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await authClient.updateUser({ name: name.trim() });
      if (res?.error) throw new Error(res.error.message || "Could not update profile.");
      await refetch?.();
      toast.add({
        type: "success",
        title: "Profile updated",
        description: "Your display name has been saved.",
      });
    } catch (err) {
      toast.add({
        type: "error",
        title: "Update failed",
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <p className="text-primary font-mono text-xs font-bold tracking-[0.2em] uppercase">
          Preferences
        </p>
        <h1 className="mt-1 font-serif text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
          Settings
        </h1>
      </div>

      <form onSubmit={handleSave} className="brutal-card brutal-card-sm flex flex-col gap-5 p-6">
        <div className="space-y-1.5">
          <label htmlFor="display-name" className="text-sm font-semibold">
            Display Name
          </label>
          <input
            id="display-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="border-border bg-background focus:ring-primary w-full rounded-sm border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold">Email</label>
          <input
            type="email"
            disabled
            value={session?.user?.email ?? ""}
            className="border-border bg-muted text-muted-foreground w-full rounded-sm border px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="red" isLoading={saving} loadingTxt="Saving..">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
