/**
 * SMTP email sending via Gmail (nodemailer).
 *
 * Reused by the verification OTP route and server actions. Writes to
 * `email_log` so every transactional email is tracked.
 */

import nodemailer from "nodemailer";
import { db } from "~/db";
import { emailLog } from "~/db/schema";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  template?: string;
  relatedType?: string;
  relatedId?: string;
}

export interface SendEmailResult {
  success: boolean;
  error?: string;
}

type Transporter = ReturnType<typeof nodemailer.createTransport>;

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      throw new Error(
        "Email is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD.",
      );
    }
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }
  return transporter;
}

export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendEmailResult> {
  const _start = Date.now();
  try {
    const transport = getTransporter();

    await transport.sendMail({
      from: `"Living Flames" <${process.env.GMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    // Log successful delivery
    await db.insert(emailLog).values({
      toEmail: options.to,
      template: options.template ?? "unknown",
      subject: options.subject,
      status: "sent",
      providerId: "smtp.gmail.com",
      error: null,
      relatedType: options.relatedType ?? null,
      relatedId: options.relatedId ?? null,
    });

    return { success: true };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);

    // Log failed delivery
    try {
      await db.insert(emailLog).values({
        toEmail: options.to,
        template: options.template ?? "unknown",
        subject: options.subject,
        status: "failed",
        providerId: "smtp.gmail.com",
        error: errorMessage,
        relatedType: options.relatedType ?? null,
        relatedId: options.relatedId ?? null,
      });
    } catch {
      // Logging failure must not block the caller
    }

    return { success: false, error: errorMessage };
  }
}
