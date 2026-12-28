import { getUploadAuthParams } from "@imagekit/next/server";
import { getDashboardViewer } from "~/lib/dashboard/access";

// Signs one browser → ImageKit upload (each token works once). Admin only: the params let anyone upload to the account.
export async function GET() {
  const viewer = await getDashboardViewer();
  if (
    !viewer ||
    (viewer.baseRole !== "admin" && viewer.baseRole !== "super_admin")
  ) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return Response.json(
    getUploadAuthParams({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
      publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
    }),
  );
}
