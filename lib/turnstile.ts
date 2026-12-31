export interface TurnstileVerifyResult {
  success: boolean;
  error?: string;
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * When `CLOUDFLARE_TURNSTILE_SECRET_KEY` is not configured, verification is skipped.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
): Promise<TurnstileVerifyResult> {
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { success: true };
  }

  const trimmed = token?.trim();
  if (!trimmed) {
    return {
      success: false,
      error: "Please complete the security check.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: trimmed,
    });

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      },
    );

    if (!res.ok) {
      return {
        success: false,
        error: "Unable to verify security check. Please try again.",
      };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        success: false,
        error: "Security check failed. Please try again.",
      };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Unable to verify security check. Please try again.",
    };
  }
}
