import Link from "next/link";
import React from "react";
import { Button } from "~/components/shadcn/button";

export default function Home() {
  return (
    <div>
      <Button nativeButton={false} render={<Link href="/sign-in" />}>
        <span>Sign In</span>
      </Button>
    </div>
  );
}
