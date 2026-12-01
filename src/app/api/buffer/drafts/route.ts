import { NextResponse } from "next/server";
import { createDraftPost, type DraftAsset, isBufferConfigured } from "@/lib/buffer/client";
import { isAuthorizedBufferDraftRequest } from "@/lib/server/buffer-auth";

export const runtime = "nodejs";

type DraftRequest = {
  channelId?: unknown;
  text?: unknown;
  asset?: unknown;
};

function validateAsset(value: unknown): DraftAsset | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "object") throw new Error("Invalid media selection.");

  const candidate = value as Record<string, unknown>;
  if (candidate.type !== "image" && candidate.type !== "video") {
    throw new Error("Media must be an image or video.");
  }
  if (typeof candidate.url !== "string") throw new Error("Media URL is missing.");

  let parsed: URL;
  try {
    parsed = new URL(candidate.url);
  } catch {
    throw new Error("Media URL is invalid.");
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") {
    throw new Error("Only public HTTPS Cloudinary media URLs are allowed.");
  }
  return { type: candidate.type, url: parsed.toString() };
}

export async function POST(request: Request) {
  if (!process.env.BUFFER_DRAFT_SECRET) {
    return NextResponse.json(
      { error: "BUFFER_DRAFT_SECRET is not configured on the server." },
      { status: 503 }
    );
  }
  if (!isAuthorizedBufferDraftRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!isBufferConfigured()) {
    return NextResponse.json(
      { error: "Set BUFFER_API_KEY and BUFFER_ORG_ID in the server environment." },
      { status: 503 }
    );
  }

  let body: DraftRequest;
  try {
    body = (await request.json()) as DraftRequest;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body.channelId !== "string" || body.channelId.length > 200) {
    return NextResponse.json({ error: "A valid Buffer channel is required." }, { status: 400 });
  }
  if (typeof body.text !== "string" || body.text.trim().length < 1 || body.text.length > 5000) {
    return NextResponse.json({ error: "Post text must contain 1–5000 characters." }, { status: 400 });
  }

  try {
    const asset = validateAsset(body.asset);
    const post = await createDraftPost({
      channelId: body.channelId,
      text: body.text,
      asset,
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create Buffer draft.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
