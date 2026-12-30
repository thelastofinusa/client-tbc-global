"use client";

import { ExternalLinkIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { siteConfig } from "~/config/site.config";
import type { DashboardViewer } from "~/lib/dashboard/access";
import { updateUserProfile } from "~/lib/dashboard/actions";
import { getInitials, sleep } from "~/lib/utils";
import type { SocialItem } from "~/sanity/queries/socials.query";
import { Button } from "../shadcn/button";
import { Input } from "../shadcn/input";
import { Label } from "../shadcn/label";
import { toast } from "../shadcn/toast";

const SANITY_SOCIALS_HREF = "/studio/structure/social" as Route;

interface SettingsFormProps {
  viewer: DashboardViewer;
  initialSocials?: SocialItem[];
}

type ProfileValues = {
  name: string;
  location: string;
  phone: string;
  address: string;
  birthday: string;
};

function toProfileValues(viewer: DashboardViewer): ProfileValues {
  return {
    name: viewer.fullName ?? "",
    location: viewer.location ?? "",
    phone: viewer.phone ?? "",
    address: viewer.address ?? "",
    birthday: viewer.birthday ?? "",
  };
}

function normalizeProfileValues(values: ProfileValues): ProfileValues {
  return {
    name: values.name.trim(),
    location: values.location.trim(),
    phone: values.phone.trim(),
    address: values.address.trim(),
    birthday: values.birthday.trim(),
  };
}

export function SettingsForm({
  viewer,
  initialSocials = [],
}: SettingsFormProps) {
  const canAccessStudio =
    viewer.baseRole === "admin" || viewer.baseRole === "super_admin";

  const {
    fullName: viewerFullName,
    location: viewerLocation,
    phone: viewerPhone,
    address: viewerAddress,
    birthday: viewerBirthday,
  } = viewer;

  const [baseline, setBaseline] = React.useState<ProfileValues>(() =>
    toProfileValues(viewer),
  );
  const [values, setValues] = React.useState<ProfileValues>(() =>
    toProfileValues(viewer),
  );
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);

  const valuesRef = React.useRef(values);
  valuesRef.current = values;

  const baselineRef = React.useRef(baseline);
  baselineRef.current = baseline;

  React.useEffect(() => {
    const next: ProfileValues = {
      name: viewerFullName ?? "",
      location: viewerLocation ?? "",
      phone: viewerPhone ?? "",
      address: viewerAddress ?? "",
      birthday: viewerBirthday ?? "",
    };

    const wasDirty =
      JSON.stringify(normalizeProfileValues(valuesRef.current)) !==
      JSON.stringify(normalizeProfileValues(baselineRef.current));

    setBaseline(next);
    if (!wasDirty) {
      setValues(next);
    }
  }, [
    viewerFullName,
    viewerLocation,
    viewerPhone,
    viewerAddress,
    viewerBirthday,
  ]);

  const normalizedCurrent = normalizeProfileValues(values);
  const normalizedBaseline = normalizeProfileValues(baseline);
  const isDirty =
    JSON.stringify(normalizedCurrent) !== JSON.stringify(normalizedBaseline);

  function handleFieldChange(field: keyof ProfileValues) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = e.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
    };
  }

  function handleCancel() {
    setValues(baseline);
  }

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty || isSavingProfile) return;

    setIsSavingProfile(true);

    try {
      await sleep();
      await updateUserProfile({
        name: normalizedCurrent.name,
        firstName: undefined,
        lastName: undefined,
        phone: normalizedCurrent.phone,
        location: normalizedCurrent.location,
        address: normalizedCurrent.address,
        birthday: normalizedCurrent.birthday,
      });
      setBaseline(normalizedCurrent);
      setValues(normalizedCurrent);
      toast.add({
        title: "Profile saved",
        description: "Your changes have been updated.",
      });
    } catch (err) {
      toast.add({
        title: "Failed to update profile",
        description: err instanceof Error ? err.message : "An error occurred",
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleProfileSubmit} className="flex flex-col gap-6">
        <Frame className="rounded-xl">
          <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
            <FrameHeader className="gap-1 p-0">
              <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
                Personal details
              </FrameTitle>
              <FrameDescription className="text-sm leading-relaxed">
                Update your profile and contact details. Your sign-in email
                can&apos;t be changed here.
              </FrameDescription>
            </FrameHeader>

            <div className="mt-6 flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-name">Full name</Label>
                  <Input
                    id="settings-name"
                    name="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={handleFieldChange("name")}
                    className="bg-background"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-email">Email address</Label>
                  <Input
                    id="settings-email"
                    name="email"
                    type="email"
                    disabled
                    readOnly
                    defaultValue={viewer.email}
                    aria-describedby="settings-email-help"
                    className="bg-background"
                  />
                  <p
                    id="settings-email-help"
                    className="text-muted-foreground text-xs"
                  >
                    Email is tied to your authenticated account.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-location">Location</Label>
                  <Input
                    id="settings-location"
                    name="location"
                    placeholder="e.g. Kudenda, Kaduna"
                    value={values.location}
                    onChange={handleFieldChange("location")}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-phone">Phone number</Label>
                  <Input
                    id="settings-phone"
                    name="phone"
                    type="tel"
                    placeholder="+234 ..."
                    value={values.phone}
                    onChange={handleFieldChange("phone")}
                    className="bg-background"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-address">Address</Label>
                  <Input
                    id="settings-address"
                    name="address"
                    placeholder="Street address, area"
                    value={values.address}
                    onChange={handleFieldChange("address")}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-birthday">Birthday</Label>
                  <Input
                    id="settings-birthday"
                    name="birthday"
                    type="date"
                    value={values.birthday}
                    onChange={handleFieldChange("birthday")}
                    className="bg-background flex-1"
                  />
                </div>
              </div>
            </div>
          </FramePanel>

          <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
            <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
              {isDirty ? "Unsaved changes" : "All changes saved"}
            </span>

            <div className="flex items-center gap-2.5">
              {isDirty && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingProfile}
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={!isDirty || isSavingProfile}
                isLoading={isSavingProfile}
                loadingTxt="Saving..."
              >
                Save changes
              </Button>
            </div>
          </FrameFooter>
        </Frame>
      </form>

      {/* Socials Section */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-5 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              {getInitials(siteConfig.title)} Socials
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Public social channels configured for the website footer.
            </FrameDescription>
          </FrameHeader>

          {initialSocials.length === 0 ? (
            <p className="text-muted-foreground mt-6 rounded-lg border border-dashed p-4 text-sm">
              No social links configured yet.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
              {initialSocials.map((item) => (
                <a
                  key={item._id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-background flex cursor-default items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.platform}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {item.url}
                    </p>
                  </div>
                  <p className="text-primary inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium hover:underline">
                    <span>Visit</span>
                    <ExternalLinkIcon className="size-3.5" />
                  </p>
                </a>
              ))}
            </div>
          )}
        </FramePanel>

        {canAccessStudio && (
          <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
            <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
              Sanity Studio
            </span>

            <Link
              href={SANITY_SOCIALS_HREF}
              className="text-primary flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.12em] uppercase"
            >
              <span>Open Socials Schema</span>
              <ExternalLinkIcon className="size-3" />
            </Link>
          </FrameFooter>
        )}
      </Frame>
    </div>
  );
}
