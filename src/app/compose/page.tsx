import mediaLibrary from "../../../media/asset-library.json";
import ComposeForm from "./compose-form";

type AssetRecord = {
  id: string;
  title: string;
  format: string;
  dimensions?: string;
  url: string;
  notes?: string;
};

export default function ComposePage() {
  const assets = (mediaLibrary.assets as AssetRecord[]).filter((asset) =>
    /^https:\/\/res\.cloudinary\.com\//i.test(asset.url)
  );

  return (
    <div className="p-6 md:p-8 max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Compose</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          Prepare channel-specific copy and save media-backed drafts to Buffer.
        </p>
      </div>
      <ComposeForm assets={assets} />
    </div>
  );
}
