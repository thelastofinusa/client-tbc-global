import { Body, Link, Text } from "@react-email/components";
import { ParentEmail } from "./parent";

interface VerificationSuccessProps {
  email: string;
  name?: string;
}

export function VerificationSuccess({ email, name }: VerificationSuccessProps) {
  const displayName = name ?? email.split("@")[0];

  return (
    <ParentEmail preview="Your email is verified" heading="Living Flames">
      <Text>Hi {displayName},</Text>
      <Text>
        Your email <strong>{email}</strong> has been successfully verified.
      </Text>
      <Text>
        You can now sign in to your dashboard. Once a super admin approves your
        registration, you’ll be able to check in at services and access member
        features.
      </Text>
      <Body>
        <Link href="https://livingflames.vercel.app/sign-in">
          Sign in to your dashboard
        </Link>
      </Body>
      <Text>
        If you didn’t sign up for Living Flames, please contact support
        immediately.
      </Text>
    </ParentEmail>
  );
}
