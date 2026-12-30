"use client";

import { useState } from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { confirmSupporter } from "~/lib/dashboard/actions";
import type { Supporter } from "~/lib/dashboard/types";

interface PartnersListProps {
  supporters: Supporter[];
}

export function PartnersList({ supporters }: PartnersListProps) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  const handleConfirm = async (id: string) => {
    const amountKobo = parseInt(amount, 10);
    if (!amountKobo || amountKobo <= 0) {
      alert("Please enter a valid amount in kobo.");
      return;
    }
    setConfirming(id);
    try {
      await confirmSupporter({
        id,
        amountKobo,
      });
      setAmount("");
      setConfirming(null);
    } catch (err) {
      setConfirming(null);
      alert(err instanceof Error ? err.message : "Failed to confirm payment.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {supporters.map((supporter) => (
        <Frame key={supporter.id} stacked className="rounded-2xl">
          <FramePanel className="rounded-xl p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                  {supporter.name}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {supporter.email}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {supporter.referenceCode}
                  {supporter.projectTitle ? ` · ${supporter.projectTitle}` : ""}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {supporter.plan} · Submitted{" "}
                  {new Date(supporter.submittedAt).toLocaleDateString()}
                </p>
              </div>
              <span
                className={
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase" +
                  (supporter.status === "confirmed"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                    : supporter.status === "pledged"
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-700"
                      : "border-border bg-muted/40 text-muted-foreground")
                }
              >
                {supporter.status}
              </span>
            </div>

            {supporter.status === "pledged" && (
              <div className="border-border/70 bg-muted/40 mt-4 rounded-lg border p-4">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <span className="text-muted-foreground font-mono text-xs">
                    Amount Received (₦)
                  </span>
                  <span className="text-muted-foreground font-mono text-xs">
                    Intended: ₦
                    {(supporter.intendedAmountKobo ?? 0).toLocaleString()}
                  </span>
                </div>
                <input
                  type="number"
                  placeholder="Amount in kobo"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-background border-border focus:border-primary w-full rounded border px-3 py-2 text-sm focus:outline-none"
                  disabled={confirming === supporter.id}
                />
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={confirming === supporter.id || !amount}
                    onClick={() => handleConfirm(supporter.id)}
                    isLoading={confirming === supporter.id}
                    loadingTxt="Confirming.."
                  >
                    Confirm Payment
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={confirming === supporter.id}
                    onClick={() => setAmount("")}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {supporter.status === "confirmed" && (
              <FrameFooter className="mt-4 flex-row items-center justify-between px-0 py-2 text-[10px] font-medium tracking-[0.12em] uppercase">
                <span className="text-emerald-600">
                  Confirmed · ₦{(supporter.totalPaidKobo ?? 0).toLocaleString()}
                  received
                </span>
              </FrameFooter>
            )}
          </FramePanel>
        </Frame>
      ))}
    </div>
  );
}
