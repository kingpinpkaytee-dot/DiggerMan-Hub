"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileVideo, UploadCloud } from "lucide-react";

type CloudinaryVideo = {
  asset_id: string;
  public_id: string;
  secure_url: string;
  bytes: number;
  duration?: number;
  width?: number;
  height?: number;
  format: string;
};

type UploadRow = {
  name: string;
  state: "waiting" | "uploading" | "uploaded" | "error";
  message?: string;
  asset?: CloudinaryVideo;
};

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);

export default function VideoUploadPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [adminSecret, setAdminSecret] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || []);
    setError("");
    setRows([]);
    const invalid = selected.find((file) =>
      !ACCEPTED_TYPES.has(file.type) || file.size < 1 || file.size > MAX_VIDEO_BYTES
    );
    if (invalid) {
      setFiles([]);
      setError(`${invalid.name}: use MP4, MOV or WebM and keep each file under 100 MB.`);
      event.target.value = "";
      return;
    }
    setFiles(selected);
  }

  async function uploadSelected() {
    if (!adminSecret || files.length === 0 || busy) return;
    setBusy(true);
    setError("");
    const initialRows = files.map((file) => ({ name: file.name, state: "waiting" as const }));
    setRows(initialRows);

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      setRows((current) => current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, state: "uploading" } : row
      ));

      try {
        const signingResponse = await fetch("/api/cloudinary/sign-video-upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminSecret}`,
          },
          cache: "no-store",
          body: JSON.stringify({
            fileName: file.name,
            size: file.size,
            contentType: file.type,
          }),
        });
        const signingData = await signingResponse.json();
        if (!signingResponse.ok) {
          throw new Error(signingData.error || "Cloudinary did not authorize this upload.");
        }

        const form = new FormData();
        form.append("file", file);
        form.append("api_key", signingData.apiKey);
        form.append("signature", signingData.signature);
        for (const [key, value] of Object.entries(signingData.params as Record<string, string>)) {
          form.append(key, value);
        }

        const uploadResponse = await fetch(signingData.uploadUrl, { method: "POST", body: form });
        const uploadData = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadData.error?.message || "Cloudinary upload failed.");
        }

        const asset = uploadData as CloudinaryVideo;
        setRows((current) => current.map((row, rowIndex) =>
          rowIndex === index
            ? { ...row, state: "uploaded", asset, message: "Uploaded to the review inbox; manual review still required." }
            : row
        ));
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "Upload failed.";
        setRows((current) => current.map((row, rowIndex) =>
          rowIndex === index ? { ...row, state: "error", message } : row
        ));
      }
    }

    setBusy(false);
  }

  const uploadedCount = rows.filter((row) => row.state === "uploaded").length;

  return (
    <section className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-4">
      <div className="flex items-center gap-2">
        <UploadCloud className="h-5 w-5 text-[hsl(var(--primary))]" />
        <div>
          <h2 className="text-lg font-semibold">Secure video intake</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Upload selected Acer videos directly from this browser to Cloudinary. They enter the review workflow and are not added to publishing automation.
          </p>
        </div>
      </div>

      <label className="block space-y-1.5 text-sm">
        <span>Hub admin key</span>
        <input
          type="password"
          value={adminSecret}
          onChange={(event) => setAdminSecret(event.target.value)}
          placeholder="Same BUFFER_DRAFT_SECRET used in Compose"
          autoComplete="off"
          className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-sm"
        />
      </label>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          multiple
          onChange={selectFiles}
          className="block w-full text-xs text-[hsl(var(--muted-foreground))] file:mr-3 file:rounded-lg file:border-0 file:bg-[hsl(var(--accent))] file:px-3 file:py-2 file:text-xs file:font-medium file:text-[hsl(var(--foreground))]"
        />
        <button
          type="button"
          onClick={uploadSelected}
          disabled={!adminSecret || files.length === 0 || busy}
          className="shrink-0 rounded-lg bg-[hsl(var(--primary))] px-4 py-2 text-sm font-semibold text-[hsl(var(--primary-foreground))] disabled:opacity-50"
        >
          {busy ? "Uploading…" : `Upload ${files.length || ""} video(s)`}
        </button>
      </div>

      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        Accepted: MP4, MOV and WebM · 100 MB maximum per file · direct browser-to-Cloudinary transfer.
      </p>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-300">
        Every upload is tagged <strong>review-required</strong> and <strong>not-approved-for-publication</strong>. The API secret never reaches the browser. These Cloudinary files use public delivery URLs, so this is a workflow/manifest gate—not private storage. Do not upload confidential media. Uploading does not approve a video, add it to Compose, schedule a post or publish anything.
      </div>

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {rows.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            {uploadedCount} of {rows.length} uploaded successfully.
          </p>
          {rows.map((row, index) => (
            <div key={`${row.name}-${index}`} className="rounded-lg border border-[hsl(var(--border))] p-3 text-xs">
              <div className="flex items-start gap-2">
                <FileVideo className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="break-all font-medium">{row.name}</p>
                  <p className={
                    row.state === "uploaded" ? "mt-1 text-emerald-500" :
                    row.state === "error" ? "mt-1 text-red-400" :
                    "mt-1 text-[hsl(var(--muted-foreground))]"
                  }>
                    {row.state === "uploading" ? "Uploading…" : row.message || row.state}
                  </p>
                  {row.asset && (
                    <a href={row.asset.secure_url} target="_blank" rel="noreferrer" className="mt-1 inline-block break-all text-[hsl(var(--primary))] underline">
                      Open Cloudinary review-inbox video
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
