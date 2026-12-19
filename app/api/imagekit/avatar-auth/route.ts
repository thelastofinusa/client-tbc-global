import { getUploadAuthParams } from "@imagekit/next/server";
import { getUser } from "~/lib/auth/server";

export async function GET() {
  const user = await getUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!user.emailVerified) {
    return Response.json(
      { error: "Please verify your email to upload an avatar." },
      { status: 403 },
    );
  }

  return Response.json({
    ...getUploadAuthParams({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
      publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
    }),
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
    folder: `/avatars/${user.id}`,
  });
}
