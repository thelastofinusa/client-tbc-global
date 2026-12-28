import { render } from "@react-email/render";
import { type NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { VerificationSuccess } from "~/components/email/verification-success";

export async function POST(req: NextRequest) {
  try {
    const { email, name } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 },
      );
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json(
        { error: "Email is not configured." },
        { status: 500 },
      );
    }

    const html = await render(
      <VerificationSuccess email={email} name={name} />,
    );

    const smtp = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await smtp.sendMail({
      from: `"Living Flames" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Your email is verified",
      html,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to send verification success email:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send email." },
      { status: 500 },
    );
  }
}
