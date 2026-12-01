# DiggerMan Hub — Social War Room

A command workspace for DiggerMan / The Kingpin Entertainment's catalogue marketing, media library and social publishing preparation.

**Stack:** Next.js 15 App Router · TypeScript · Tailwind CSS · Prisma + SQLite.

## Current features

- Dark command-center UI with sidebar navigation.
- Media Library backed by the add-only `media/asset-library.json` manifest.
- Public Cloudinary image URLs for approved artwork and social creative.
- Secure direct-to-Cloudinary video intake from the browser, with server-side signatures and a quarantined review folder.
- Buffer GraphQL channel discovery and secure draft creation.
- Compose flow saves drafts to Buffer without scheduling or publishing them.
- Starter screens for Inbox, Schedule and Channels.
- Native Meta, X, LinkedIn and TikTok OAuth files remain scaffolding; they are not yet production-ready.

## Quick start

```bash
npm install
cp .env.example .env.local
npx prisma db push
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Buffer GraphQL setup

The current Buffer API uses GraphQL at `https://api.buffer.com`. The older REST API at `api.bufferapp.com/1` has been replaced in this project.

Set these server-only values in `.env.local`:

- `BUFFER_API_KEY`: create this in Buffer under Settings → API.
- `BUFFER_ORG_ID`: the Buffer organization ID for the DiggerMan workspace.
- `BUFFER_DRAFT_SECRET`: a separate, long random secret that protects Hub's Buffer channel and draft endpoints.

The Compose page asks for the Hub draft secret when connecting. The Buffer API key stays on the server and is never sent to the browser.

## Cloudinary video intake

Set these additional values as server-only environment variables in local development and the deployment environment:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The Media Library uses the existing `BUFFER_DRAFT_SECRET` bearer key to authorize upload-signature requests. The server signs a fixed review-inbox destination and review-only tags; the browser uploads file bytes directly to Cloudinary. The API secret is never returned to the browser. Supported inputs are MP4, MOV and WebM up to 100 MB per file.

All uploads are tagged `review-required` and `not-approved-for-publication`. They do not automatically enter Compose, Buffer, or any social publishing workflow. These are public Cloudinary delivery assets, so the quarantine is a workflow/manifest gate rather than private storage; do not upload confidential media. An upload only stores the video in Cloudinary; a separate manual review and explicit manifest approval are still required before automation can use it. Configure the Cloudinary environment variables before attempting uploads. The uploader is part of the draft PR and is not available on production until the change is reviewed, merged and deployed.

**Safety:** Compose creates Buffer drafts only (`saveToDraft: true`). It does not schedule or publish. Review captions, artwork, release status, rights and platform formatting in Buffer before scheduling. Do not deploy the current dashboard publicly without adding real user authentication and per-user authorization.

## Media library

- `media/asset-library.json` is the automation-facing index of public Cloudinary media URLs.
- `media/READY-TO-POST.md` records imports, review status and platform-specific requirements.
- The library is add-only: preserve existing Cloudinary references and site imagery.
- The catalogue video remains `review_required`; it is not selectable in Compose until visual, audio and rights checks are complete.
- Do not place API keys or draft secrets in Git, client-side code, screenshots or chat.

## Native OAuth (later)

Create provider apps and configure the related values in `.env.local`:

| Platform | Developer console |
| --- | --- |
| Meta (Facebook / Instagram) | https://developers.facebook.com |
| X | https://developer.x.com |
| LinkedIn | https://www.linkedin.com/developers |
| TikTok | https://developers.tiktok.com |

The helpers live in `src/lib/oauth/providers.ts`. OAuth callback routes, token storage and channel sync still require implementation and testing.

## Project structure

```
src/
  app/                 # App Router pages and API routes
  components/
    layout/            # Sidebar and shell
    ui/                # Button, Card and other UI components
  lib/
    buffer/            # Buffer GraphQL client
    server/            # Server-only authorization helpers
    oauth/             # Provider configs and auth URL builders
    prisma.ts          # Prisma client singleton
    utils.ts           # Shared UI helpers
media/
  asset-library.json   # Public artwork and video manifest
  READY-TO-POST.md     # Asset review and platform readiness notes
prisma/
  schema.prisma        # SQLite models (switchable to PostgreSQL)
```

## Next engineering stages

1. Add full authentication and per-user authorization before public deployment.
2. Add platform-specific previews and content validation.
3. Add a separate, explicitly confirmed scheduling workflow.
4. Complete OAuth integrations and Inbox / Schedule persistence.

## License

Private — DiggerMan Hub / The Kingpin Entertainment Pty Ltd.
