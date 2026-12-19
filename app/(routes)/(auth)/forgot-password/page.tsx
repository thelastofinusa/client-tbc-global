import React from 'react'
import { AuthForm } from '../_components/submit'
import Link from 'next/link'

export default function ForgotPassword() {
  return (
        <section className="flex flex-col gap-8">
      <React.Suspense>
        <AuthForm type="sign-up" />
      </React.Suspense>

      <p className="border-line text-muted-foreground border-t pt-6 text-sm">
        Remembered your password?{" "}
        <Link
          href="/sign-in"
          className="text-primary font-bold underline underline-offset-2"
        >
          Sign In
        </Link>
      </p>
    </section>
  )
}
