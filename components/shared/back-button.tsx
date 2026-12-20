"use client";

import { ArrowLeftIcon } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { Button } from "~/components/shadcn/button";

interface BackButtonProps {
  fallbackHref?: Route;
  label?: string;
}

export function BackButton({ fallbackHref = "/", label = "Go Back" }: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    // Only step back if there is a prior entry in this tab's history;
    // otherwise fall back so direct 404 visits don't strand the user.
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }

    router.push(fallbackHref);
  };

  return (
    <Button variant="red" size="lg" type="button" onClick={handleBack}>
      <ArrowLeftIcon />
      <span>{label}</span>
    </Button>
  );
}
