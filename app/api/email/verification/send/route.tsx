import { render } from "@react-email/render";
import { type NextRequest, NextResponse } from "next/server";
import { VerificationOTP } from "~/components/email/verification-otp";
import { sendEmail } from "~/lib/email";
import { rateLimit } from "~/lib/rate-limiter";

export async function POST(req: NextRequest) {
  try {
    const { email, otp, type } = await req.json();

    // Rate limit per email address (5 requests per hour)
    if (email) {
      const rl = rateLimit(`email-send:${email.toLowerCase()}`, {
        limit: 5,
        windowMs: 60 * 60 * 1000,
      });
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many verification emails. Try again later." },
          { status: 429 },
        );
      }
    }

    if (!email || !otp || !type) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 },
      );
    }

    const html = await render(
      <VerificationOTP email={email} otp={otp} type={type} />,
    );

    const result = await sendEmail({
      to: email,
      subject: `Your verification code – ${type}`,
      html,
      template: "verification-otp",
      relatedType: "verification",
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Failed to send email." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to send verification email:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send email." },
      { status: 500 },
    );
  }
}
