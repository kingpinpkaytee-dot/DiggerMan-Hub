import { timingSafeEqual } from "node:crypto";

export function isAuthorizedBufferDraftRequest(request: Request): boolean {
  const expected = process.env.BUFFER_DRAFT_SECRET;
  if (!expected) return false;

  const authorization = request.headers.get("authorization") || "";
  const supplied = authorization.replace(/^Bearer\s+/i, "");
  if (!supplied) return false;

  const expectedBytes = Buffer.from(expected, "utf8");
  const suppliedBytes = Buffer.from(supplied, "utf8");
  return (
    expectedBytes.length === suppliedBytes.length &&
    timingSafeEqual(expectedBytes, suppliedBytes)
  );
}
