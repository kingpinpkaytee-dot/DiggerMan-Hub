# DiggerMan Hub

A social publishing workspace for DiggerMan and The Kingpin Entertainment.

## Current workspace

- Next.js App Router, TypeScript and Tailwind.
- Command Center, Compose, Inbox, Schedule, Channels and Settings screens.
- Media Library page backed by `media/asset-library.json`.
- Public release artwork and approved-download URLs are hosted on Cloudinary.
- Buffer GraphQL integration for server-side channel discovery and draft creation.
- Native Meta, X, LinkedIn and TikTok OAuth files remain starter scaffolding and are not yet production-ready.

## Local setup

1. Install Node.js and dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Configure the database and the Buffer values below.
4. Run `npx prisma db push` and `npm run dev`.

### Buffer GraphQL setup

The current Buffer API is GraphQL at `https://api.buffer.com`; the legacy `api.bufferapp.com/1` REST client is no longer used by this project.

Set these server-only values in `.env.local`:

- `BUFFER_API_KEY`: create this in Buffer under Settings → API.
- `BUFFER_ORG_ID`: the organization ID for the DiggerMan workspace.
- `BUFFER_DRAFT_SECRET`: a separate, long random secret that protects the Hub's channel and draft API routes.

The Compose page asks for `BUFFER_DRAFT_SECRET` when connecting. The Buffer API key is never sent to the browser. Channel discovery and draft creation are protected by the separate secret. Do not deploy the current dashboard publicly without adding real user authentication and access controls.

### Publishing safety

- Compose creates Buffer drafts only (`saveToDraft: true`). It does not schedule or publish posts.
- Review the caption, chosen artwork, release status, rights and platform formatting in Buffer before scheduling.
- The video item in the media manifest remains `review_required` and is not offered as a Compose attachment.
- The media library is add-only. Preserve existing Cloudinary references and do not remove established imagery.
- Do not store API keys or draft secrets in Git, client-side code, screenshots or chat.

## Media manifest

`media/asset-library.json` is the automation-facing index for public image and video URLs. `media/READY-TO-POST.md` records imports, review status and platform-specific restrictions.

## Next engineering stages

1. Add authentication and per-user authorization before enabling public deployment.
2. Add platform-specific post previews and channel validation.
3. Add a separate, user-confirmed scheduling workflow.
4. Complete OAuth integrations and inbox/schedule persistence.
