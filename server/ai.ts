import { eq, sql } from "drizzle-orm";
import { db } from "~/db";
import * as s from "~/db/schema";

export type AIProviderRow = {
  id: number;
  provider: string;
  model: string;
  enabled: boolean;
  fallbackOrder: number;
  updatedAt: Date;
};

export async function getAIProviders(): Promise<AIProviderRow[]> {
  return db
    .select({
      id: s.aiProviders.id,
      provider: s.aiProviders.provider,
      model: s.aiProviders.model,
      enabled: s.aiProviders.enabled,
      fallbackOrder: s.aiProviders.fallbackOrder,
      updatedAt: s.aiProviders.updatedAt,
    })
    .from(s.aiProviders)
    .orderBy(s.aiProviders.fallbackOrder, s.aiProviders.id);
}

export async function setAIProviderEnabled(
  provider: string,
  enabled: boolean,
): Promise<void> {
  await db
    .update(s.aiProviders)
    .set({ enabled })
    .where(eq(s.aiProviders.provider, provider));
}

export async function reorderAIProviders(order: string[]): Promise<void> {
  const updates = order.map((provider, index) =>
    db
      .update(s.aiProviders)
      .set({ fallbackOrder: index })
      .where(eq(s.aiProviders.provider, provider)),
  );
  await Promise.all(updates);
}
