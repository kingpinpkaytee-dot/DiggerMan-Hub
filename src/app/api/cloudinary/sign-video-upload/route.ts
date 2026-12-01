import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isAuthorizedBufferDraftRequest } from "@/lib/server/buffer-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);

function cloudinarySignature(params: Record<string, string>, apiSecret: string) {
  const canonical = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(canonical + apiSecret, "utf8").digest("hex");
}

export async function POST(request: Request) {
  if (!process.env.BUFFER_DRAFT_SECRET) {
    return NextResponse.json(
      { error: "BUFFER_DRAFT_SECRET is not configured on the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (!isAuthorizedBufferDraftRequest(request)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET as server-only environment variables." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { fileName?: unknown; size?: unknown; contentType?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body.fileName !== "string" || body.fileName.trim().length < 1 || body.fileName.length > 240) {
    return NextResponse.json({ error: "A valid video filename is required." }, { status: 400 });
  }
  if (typeof body.size !== "number" || !Number.isFinite(body.size) || body.size < 1 || body.size > MAX_VIDEO_BYTES) {
    return NextResponse.json({ error: "Video must be between 1 byte and 100 MB." }, { status: 413 });
  }
  if (typeof body.contentType !== "string" || !ALLOWED_TYPES.has(body.contentType)) {
    return NextResponse.json({ error: "Only MP4, MOV and WebM video files are supported." }, { status: 415 });
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const publicId = `diggerman/review-inbox/review_${randomUUID().replace(/-/g, "")}`;
  const params = {
    context: "campaign=diggerman_catalogue|review_status=review_required|automation=blocked_until_manual_approval",
    overwrite: "false",
    public_id: publicId,
    tags: "diggerman,acer-import,review-required,not-approved-for-publication",
    timestamp,
  };

  const signature = cloudinarySignature(params, apiSecret);
  return NextResponse.json(
    {
      cloudName,
      apiKey,
      signature,
      params,
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`,
      reviewStatus: "review_required",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
