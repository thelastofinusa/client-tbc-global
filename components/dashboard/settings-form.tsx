"use client";

import * as React from "react";
import type { DashboardViewer } from "~/lib/dashboard/access";
import { updateUserProfile } from "~/lib/dashboard/actions";
import { sleep } from "~/lib/utils";
import { Button } from "../shadcn/button";
import { Card } from "../shadcn/card";
import { Input } from "../shadcn/input";
import { Label } from "../shadcn/label";
import { toast } from "../shadcn/toast";

interface SettingsFormProps {
  viewer: DashboardViewer;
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

export function SettingsForm({ viewer }: SettingsFormProps) {
  const {
    fullName: viewerFullName,
    location: viewerLocation,
    phone: viewerPhone,
    address: viewerAddress,
    birthday: viewerBirthday,
  } = viewer;

  const [baseline, setBaseline] = React.useState<ProfileValues>(() => toProfileValues(viewer));
  const [values, setValues] = React.useState<ProfileValues>(() => toProfileValues(viewer));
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
  }, [viewerFullName, viewerLocation, viewerPhone, viewerAddress, viewerBirthday]);

  const normalizedCurrent = normalizeProfileValues(values);
  const normalizedBaseline = normalizeProfileValues(baseline);
  const isDirty = JSON.stringify(normalizedCurrent) !== JSON.stringify(normalizedBaseline);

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
      {/* Personal Details Card */}
      <Card variant="surface" className="gap-6 p-6">
        <div>
          <h2 className="font-serif text-xl font-bold">Personal details</h2>
          <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
            Update your profile and contact details. Your sign-in email can't be changed here.
          </p>
        </div>

        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="settings-name">Full name</Label>
              <Input
                id="settings-name"
                name="name"
                placeholder="Your full name"
                value={values.name}
                onChange={handleFieldChange("name")}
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
              />
              <p id="settings-email-help" className="text-muted-foreground text-xs">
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
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              variant="red"
              disabled={!isDirty || isSavingProfile}
              isLoading={isSavingProfile}
              loadingTxt="Saving..."
            >
              Save changes
            </Button>
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                disabled={isSavingProfile}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
