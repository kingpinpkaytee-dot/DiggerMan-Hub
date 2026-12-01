"use client";

import { useMemo, useState, type FormEvent } from "react";

type Channel = {
  id: string;
  name: string;
  displayName?: string | null;
  service: string;
  type: string;
  isDisconnected?: boolean;
  isLocked?: boolean;
};

type LibraryAsset = {
  id: string;
  title: string;
  format: string;
  dimensions?: string;
  url: string;
  notes?: string;
};

export default function ComposeForm({ assets }: { assets: LibraryAsset[] }) {
  const [adminSecret, setAdminSecret] = useState("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelId, setChannelId] = useState("");
  const [text, setText] = useState("");
  const [assetId, setAssetId] = useState("");
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedAsset = useMemo(
    () => assets.find((asset) => asset.id === assetId),
    [assets, assetId]
  );

  async function loadChannels() {
    setLoadingChannels(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/buffer/channels", {
        headers: { Authorization: `Bearer ${adminSecret}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load Buffer channels.");
      setChannels(data.channels || []);
      if (data.channels?.length) setChannelId(data.channels[0].id);
      if (!data.channels?.length) setMessage("No Buffer channels were returned for this organization.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load Buffer channels.");
      setChannels([]);
    } finally {
      setLoadingChannels(false);
    }
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/buffer/drafts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminSecret}`,
        },
        body: JSON.stringify({
          channelId,
          text,
          asset: selectedAsset ? { type: "image", url: selectedAsset.url } : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Draft creation failed.");
      setMessage(`Saved to Buffer drafts. Draft ID: ${data.post.id}`);
      setText("");
      setAssetId("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Draft creation failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-3">
        <div>
          <h2 className="font-semibold">Secure Buffer connection</h2>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Enter the local Hub draft key. The Buffer API key stays on the server and is never sent to this page.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="password"
            value={adminSecret}
            onChange={(event) => setAdminSecret(event.target.value)}
            placeholder="BUFFER_DRAFT_SECRET"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={loadChannels}
            disabled={!adminSecret || loadingChannels}
            className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2 text-sm font-medium text-[hsl(var(--primary-foreground))] disabled:opacity-50"
          >
            {loadingChannels ? "Loading…" : "Load Buffer channels"}
          </button>
        </div>
        {channels.length > 0 && (
          <p className="text-xs text-emerald-500">Loaded {channels.length} Buffer channel(s).</p>
        )}
      </section>

      <form
        onSubmit={saveDraft}
        className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-4"
      >
        <div>
          <h2 className="font-semibold">Create a campaign draft</h2>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Saves a draft in Buffer only. It does not schedule or publish anything.
          </p>
        </div>

        <label className="block space-y-1.5 text-sm">
          <span>Destination channel</span>
          <select
            value={channelId}
            onChange={(event) => setChannelId(event.target.value)}
            disabled={!channels.length}
            className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 disabled:opacity-60"
          >
            {channels.length === 0 && <option value="">Load channels first</option>}
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id} disabled={channel.isDisconnected || channel.isLocked}>
                {channel.displayName || channel.name} · {channel.service} ({channel.type})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-sm">
          <span>Caption / post text</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            maxLength={5000}
            placeholder="Write the DiggerMan campaign message…"
            className="w-full resize-y rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-sm"
          />
          <span className="block text-right text-xs text-[hsl(var(--muted-foreground))]">{text.length}/5000</span>
        </label>

        <label className="block space-y-1.5 text-sm">
          <span>Attach artwork (optional)</span>
          <select
            value={assetId}
            onChange={(event) => setAssetId(event.target.value)}
            className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2"
          >
            <option value="">Text-only draft</option>
            {assets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.title} · {asset.dimensions || asset.format}
              </option>
            ))}
          </select>
        </label>

        {selectedAsset && (
          <div className="flex items-center gap-3 rounded-lg border border-[hsl(var(--border))] p-3">
            <img src={selectedAsset.url.replace("/image/upload/", "/image/upload/c_limit,w_160,q_auto,f_auto/")} alt={selectedAsset.title} className="h-16 w-16 rounded-md object-contain" />
            <div className="min-w-0">
              <p className="text-sm font-medium">{selectedAsset.title}</p>
              <a href={selectedAsset.url} target="_blank" rel="noreferrer" className="text-xs text-[hsl(var(--primary))] underline">Open original asset</a>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!adminSecret || !channels.length || !channelId || !text.trim() || saving}
          className="rounded-lg bg-[hsl(var(--primary))] px-4 py-2 text-sm font-semibold text-[hsl(var(--primary-foreground))] disabled:opacity-50"
        >
          {saving ? "Saving draft…" : "Save as Buffer draft"}
        </button>

        {message && <p role="status" className="text-sm text-emerald-500">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      </form>
    </div>
  );
}
