"use server";

import { createClient } from "@sanity/client";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "~/lib/dashboard/access";
import type { SocialItem } from "~/sanity/queries/socials.query";

type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

function getSanityWriteClient() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  const token = process.env.SANITY_API_WRITE_TOKEN;

  if (!projectId || !dataset || !token) {
    return null;
  }

  return createClient({
    projectId,
    dataset,
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
    token,
    useCdn: false,
  });
}

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function revalidateSocialConsumers() {
  revalidatePath("/", "layout");
  revalidatePath("/dashboard/settings");
  revalidatePath("/studio/structure/social");
}

export async function createSocialLink(input: {
  platform: string;
  url: string;
  description?: string;
  isActive?: boolean;
}): Promise<ActionResult<SocialItem>> {
  await requireSuperAdmin();

  const platform = input.platform.trim();
  const url = input.url.trim();
  if (platform.length < 2) {
    return { ok: false, error: "Platform name must be at least 2 characters." };
  }
  if (!isValidHttpUrl(url)) {
    return { ok: false, error: "Enter a valid http or https URL." };
  }

  const client = getSanityWriteClient();
  if (!client) {
    return {
      ok: false,
      error: "Sanity write token is not configured. Use Sanity Studio instead.",
    };
  }

  const slug = toSlug(platform) || "social";
  const created = await client.create({
    _type: "social",
    platform,
    url,
    slug: { _type: "slug", current: slug },
    description: input.description?.trim() || undefined,
    isActive: input.isActive ?? true,
    order: 0,
  });

  revalidateSocialConsumers();
  return {
    ok: true,
    data: {
      _id: created._id,
      platform,
      url,
      slug,
      description: input.description?.trim() || undefined,
      isActive: input.isActive ?? true,
      order: 0,
    },
  };
}

export async function updateSocialLink(input: {
  id: string;
  platform: string;
  url: string;
  description?: string;
  isActive: boolean;
}): Promise<ActionResult> {
  await requireSuperAdmin();

  const platform = input.platform.trim();
  const url = input.url.trim();
  if (platform.length < 2) {
    return { ok: false, error: "Platform name must be at least 2 characters." };
  }
  if (!isValidHttpUrl(url)) {
    return { ok: false, error: "Enter a valid http or https URL." };
  }

  const client = getSanityWriteClient();
  if (!client) {
    return {
      ok: false,
      error: "Sanity write token is not configured. Use Sanity Studio instead.",
    };
  }

  await client
    .patch(input.id)
    .set({
      platform,
      url,
      slug: { _type: "slug", current: toSlug(platform) || "social" },
      description: input.description?.trim() || undefined,
      isActive: input.isActive,
    })
    .commit();

  revalidateSocialConsumers();
  return { ok: true };
}

export async function deleteSocialLink(id: string): Promise<ActionResult> {
  await requireSuperAdmin();

  const client = getSanityWriteClient();
  if (!client) {
    return {
      ok: false,
      error: "Sanity write token is not configured. Use Sanity Studio instead.",
    };
  }

  await client.delete(id);
  revalidateSocialConsumers();
  return { ok: true };
}
