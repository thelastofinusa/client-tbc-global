"use client";

import {
  ArrowUpRightIcon,
  GlobeIcon,
  MessageCircleIcon,
  PlusIcon,
  SendIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import * as React from "react";
import { sleep } from "~/lib/utils";
import { Button } from "../shadcn/button";
import { Card } from "../shadcn/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../shadcn/dialog";
import { Input } from "../shadcn/input";
import { Label } from "../shadcn/label";
import { NativeSelect, NativeSelectOption } from "../shadcn/native-select";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../shadcn/select";
import { Textarea } from "../shadcn/textarea";
import { toast } from "../shadcn/toast";

function getCommunityIcon(iconName: string) {
  switch (iconName?.toLowerCase()) {
    case "telegram":
    case "send":
      return SendIcon;
    case "users":
    case "forum":
    case "members":
      return UsersIcon;
    case "globe":
    case "website":
      return GlobeIcon;
    case "whatsapp":
    case "message":
    default:
      return MessageCircleIcon;
  }
}

const platformItems = [
  { label: "WhatsApp", value: "whatsapp" },
  { label: "Telegram", value: "telegram" },
  { label: "Member Forum", value: "users" },
  { label: "Website / Other", value: "globe" },
];

export function SettingsForm() {
  // Profile Form state
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);

  // Communities state
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isAddingCommunity, setIsAddingCommunity] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  // Update profile handler
  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSavingProfile(true);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const location = String(formData.get("location") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const birthday = String(formData.get("birthday") ?? "").trim();

    try {
      await sleep();

      console.log({ name, location, phone, address, birthday });
      toast.add({ title: "Profile details updated in database" });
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
            Update your profile information and contact details. Your email is tied to your sign-in
            account and cannot be modified here.
          </p>
        </div>

        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="settings-name">Full name</Label>
              <Input id="settings-name" name="name" placeholder="Your full name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-email">Email address</Label>
              <Input
                id="settings-email"
                name="email"
                type="email"
                disabled
                readOnly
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
              <Input id="settings-location" name="location" placeholder="e.g. Kudenda, Kaduna" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-phone">Phone number</Label>
              <Input id="settings-phone" name="phone" type="tel" placeholder="+234 ..." />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="settings-address">Address</Label>
              <Input id="settings-address" name="address" placeholder="Street address, area" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-birthday">Birthday</Label>
              <Input id="settings-birthday" name="birthday" type="date" />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              variant="red"
              disabled={isSavingProfile}
              isLoading={isSavingProfile}
              loadingTxt="Saving..."
            >
              Save changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Community Links Card */}
      <Card variant="surface" className="gap-6 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-bold">Join the community</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Connect with fellow church members and receive announcements across our official
              channels.
            </p>
          </div>

          {/* Super Admin Add Channel Action */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 gap-1.5 self-start sm:self-auto"
                >
                  <PlusIcon className="size-4" />
                  <span>Add Channel</span>
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Community Channel</DialogTitle>
                <DialogDescription>
                  Add a group link or broadcast channel for church members to connect.
                </DialogDescription>
              </DialogHeader>

              <form className="flex flex-col gap-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="comm-name">Channel Name</Label>
                  <Input
                    id="comm-name"
                    name="name"
                    placeholder="e.g. WhatsApp Community"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comm-href">Link / URL</Label>
                  <Input
                    id="comm-href"
                    name="href"
                    type="url"
                    placeholder="https://chat.whatsapp.com/..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comm-desc">Description</Label>
                  <Textarea
                    id="comm-desc"
                    name="description"
                    placeholder="Brief note about what this channel is used for"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="comm-icon">Platform Icon</Label>
                    <Select items={platformItems} defaultValue={platformItems[0]}>
                      <SelectTrigger aria-label="Fruit" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {platformItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comm-badge">Badge Label</Label>
                    <Input
                      id="comm-badge"
                      name="badge"
                      placeholder="e.g. Active, Channel"
                      defaultValue="Active"
                    />
                  </div>
                </div>

                <DialogFooter className="pt-2">
                  <DialogClose
                    render={
                      <Button type="button" variant="outline">
                        Cancel
                      </Button>
                    }
                  />
                  <Button
                    type="submit"
                    variant="red"
                    disabled={isAddingCommunity}
                    isLoading={isAddingCommunity}
                    loadingTxt="Adding..."
                  >
                    Add Channel
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </Card>
    </div>
  );
}
