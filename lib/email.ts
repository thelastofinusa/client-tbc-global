/**
 * SMTP email sending via nodemailer.
 *
 * Reads `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `EMAIL_FROM`,
 * falling back to `GMAIL_USER` / `GMAIL_APP_PASSWORD` on `smtp.gmail.com:465`.
 *
 * Note: Personal Gmail accounts allow roughly ~500 emails/day. When the church
 * acquires a custom domain, swap the transport here to Resend (keeping the same
 * `sendEmail()` signature so callers don't change). Writes to `email_log` so
 * every transactional email is tracked.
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

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const parsedPort = Number(process.env.SMTP_PORT);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const user =
    process.env.SMTP_USER?.trim() || process.env.GMAIL_USER?.trim() || "";
  const pass =
    process.env.SMTP_PASSWORD?.trim() ||
    process.env.GMAIL_APP_PASSWORD?.trim() ||
    "";
  const fromEmail = process.env.EMAIL_FROM?.trim() || user;
  return { host, port, secure: port === 465, user, pass, fromEmail };
}

function getTransporter(): {
  transport: Transporter;
  host: string;
  fromEmail: string;
} {
  const config = getSmtpConfig();
  if (!config.user || !config.pass) {
    throw new Error(
      "Email is not configured. Set SMTP_USER/SMTP_PASSWORD (or GMAIL_USER/GMAIL_APP_PASSWORD).",
    );
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }
  return {
    transport: transporter,
    host: config.host,
    fromEmail: config.fromEmail,
  };
}

export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendEmailResult> {
  const _start = Date.now();
  const providerHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  try {
    const { transport, host, fromEmail } = getTransporter();

    await transport.sendMail({
      from: `"Living Flames" <${fromEmail}>`,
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
      providerId: host,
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
        providerId: providerHost,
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
