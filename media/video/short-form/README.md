# DiggerMan short-form video intake

This directory documents the video intake requirements for DiggerMan Hub. Original MP4/MOV files remain on the Acer until a verified public Cloudinary delivery URL has been created.

## Intake rules

1. Keep the original source file unchanged on the Acer.
2. Check title, duration, dimensions, frame rate, video codec, audio codec and file size.
3. Review the video and audio for DiggerMan ownership or documented permission, including samples, footage, artwork and people shown.
4. Compare alternate versions before uploading. Do not publish duplicates.
5. Upload approved files to Cloudinary under `diggerman/gallery/video/` or a more specific campaign subfolder.
6. Add the final public HTTPS URL, dimensions, duration, file size, intended platforms and rights notes to `media/asset-library.json`.
7. Never publish from a local Acer path. The automation may use only validated public HTTPS URLs.
8. Do not rip or capture audio from Spotify, YouTube Music or other streaming services.

## Preferred social export

- Container: MP4
- Video: H.264
- Audio: AAC
- Vertical short-form: 1080x1920 (9:16)
- Landscape music video / YouTube: 1920x1080 (16:9) where source quality supports it
- Keep a high-quality master; create platform-specific derivatives only when needed.
- Confirm each platform's current duration, file-size and aspect-ratio limits before publishing.

## Candidate files discovered on Acer

See [READY-TO-POST.md](../../READY-TO-POST.md) and [asset-library.json](../../asset-library.json). Candidate status is not approval to publish: inspect the media and verify rights first.

## Add-only policy

Never delete, overwrite or replace existing media or website imagery. Upload new versions under distinct public IDs. Do not mark an asset as publish-ready until its CDN URL and rights/format checks are complete.
