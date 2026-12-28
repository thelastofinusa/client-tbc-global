import { Body, Link, Text } from "@react-email/components";
import { ParentEmail } from "./parent";

interface VerificationOTPProps {
  otp: string;
  email: string;
  type: "sign-in" | "email-verification" | "forget-password" | "change-email";
}

export function VerificationOTP({ otp, email, type }: VerificationOTPProps) {
  const typeLabel =
    type === "email-verification"
      ? "Email Verification"
      : type === "forget-password"
        ? "Password Reset"
        : type === "change-email"
          ? "Change Email"
          : "Sign In";

  return (
    <ParentEmail
      preview={`Your verification code is ${otp}`}
      heading="Living Flames"
    >
      <Text>
        You requested a <strong>{typeLabel}</strong> code for{" "}
        <strong>{email}</strong>.
      </Text>
      <Text>Your verification code is:</Text>
      <Body>
        <Link
          href={`https://livingflames.vercel.app/verify-email?email=${encodeURIComponent(email)}&otp=${otp}`}
        >
          {otp}
        </Link>
      </Body>
      <Text>
        This code will expire shortly. If you didn’t request this, you can
        safely ignore this email.
      </Text>
    </ParentEmail>
  );
}
