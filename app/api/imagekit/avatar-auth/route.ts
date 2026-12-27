import { getUploadAuthParams } from "@imagekit/next/server";
import { getDashboardViewer } from "~/lib/dashboard/access";

export async function GET() {
  const viewer = await getDashboardViewer();
  if (!viewer) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!viewer.emailVerified) {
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
    folder: `/avatars/${viewer.id}`,
  });
}
