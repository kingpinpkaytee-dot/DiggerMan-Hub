import { NextResponse } from "next/server";
import { getChannels, isBufferConfigured } from "@/lib/buffer/client";
import { isAuthorizedBufferDraftRequest } from "@/lib/server/buffer-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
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

  try {
    return NextResponse.json({ channels: await getChannels() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load Buffer channels.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
