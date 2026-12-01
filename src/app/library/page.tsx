import mediaLibrary from "../../../media/asset-library.json";
import VideoUploadPanel from "./video-upload-panel";
import { Download, Image as ImageIcon, Video } from "lucide-react";

type ImageAsset = {
  id: string;
  title: string;
  format: string;
  dimensions?: string;
  url: string;
  use?: string[];
  notes?: string;
};
type VideoReviewAsset = {
  id: string;
  filename: string;
  bytes: number;
  duration_seconds?: number;
  width?: number;
  height?: number;
  video_codec?: string;
  audio_codec?: string;
  assessment: string;
  status: string;
  visual_review: string;
  next_action: string;
};
type VideoAsset = {
  id: string;
  title: string;
  format: string;
  dimensions?: string;
  duration_seconds?: number;
  url: string;
  status?: string;
  notes?: string;
};

export default function MediaLibraryPage() {
  const images = mediaLibrary.assets as ImageAsset[];
  const videos = mediaLibrary.video_assets as VideoAsset[];
  const reviewQueue = mediaLibrary.video_review_queue as VideoReviewAsset[];

  return (
    <div className="p-6 md:p-8 space-y-7">
      <header>
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[hsl(var(--primary))]" />
          <h1 className="text-2xl font-bold tracking-tight">DiggerMan Media Library</h1>
        </div>
        <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          {images.length} indexed image assets · {videos.length} uploaded video asset(s) · {reviewQueue.length} local video review candidates. Only explicitly approved public CDN assets may enter publishing workflows.
        </p>
      </header>

      <VideoUploadPanel />

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Artwork and images</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Select a creative in Compose to attach it to a Buffer draft. Release-specific claims should match confirmed distributor status.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((asset) => (
            <article key={asset.id} className="overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
              <div className="aspect-square bg-black/20 p-2">
                <img
                  src={asset.url.replace("/image/upload/", "/image/upload/c_limit,w_640,q_auto,f_auto/")}
                  alt={asset.title}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="space-y-2 p-3">
                <h3 className="text-sm font-semibold">{asset.title}</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{asset.dimensions || asset.format} · {asset.format.toUpperCase()}</p>
                {asset.notes && <p className="line-clamp-3 text-xs text-[hsl(var(--muted-foreground))]">{asset.notes}</p>}
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[hsl(var(--primary))] underline"
                >
                  <Download className="h-3.5 w-3.5" /> Open / download original
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Video className="h-5 w-5 text-[hsl(var(--primary))]" />
          <h2 className="text-lg font-semibold">Video assets</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {videos.map((asset) => (
            <article key={asset.id} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{asset.title}</h3>
                <span className="rounded-full border border-amber-500/40 px-2 py-1 text-[10px] uppercase tracking-wide text-amber-400">
                  {asset.status || "review required"}
                </span>
              </div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                {asset.dimensions || asset.format} · {asset.duration_seconds ? `${asset.duration_seconds}s · ` : ""}{asset.format.toUpperCase()}
              </p>
              {asset.notes && <p className="text-xs text-[hsl(var(--muted-foreground))]">{asset.notes}</p>}
              <a href={asset.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[hsl(var(--primary))] underline">
                <Download className="h-3.5 w-3.5" /> Review / download video
              </a>
            </article>
          ))}
        </div>
        <p className="text-xs text-amber-400">
          Videos marked review_required are not offered as Compose attachments until visual, audio and rights checks are complete.
        </p>
      </section>
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Local video review queue</h2>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            These files were inspected on the Acer but are not uploaded to Cloudinary. They are not available to the publishing agent.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {reviewQueue.map((asset) => (
            <article key={asset.id} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold break-all">{asset.filename}</h3>
                <span className="shrink-0 rounded-full border border-amber-500/40 px-2 py-1 text-[10px] uppercase tracking-wide text-amber-400">{asset.status}</span>
              </div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                {asset.width && asset.height ? `${asset.width}×${asset.height}` : "Dimensions pending"} · {asset.duration_seconds ? `${Math.round(asset.duration_seconds)}s` : "duration pending"} · {(asset.bytes / 1024 / 1024).toFixed(2)} MB
              </p>
              <p className="text-xs">{asset.visual_review}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Next: {asset.next_action}</p>
              <p className="text-[10px] uppercase tracking-wide text-amber-400">Local only · not publishable</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
