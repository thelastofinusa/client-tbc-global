import React from "react";
import { AuthForm } from "../_components/submit";

export default function VerifyEmail() {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense fallback={null}>
        <AuthForm type="verify-email" />
      </React.Suspense>
    </section>
  );
}
