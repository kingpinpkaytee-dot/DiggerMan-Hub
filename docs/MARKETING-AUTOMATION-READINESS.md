# DiggerMan Marketing Automation — Readiness Map

Updated: 1 December 2026

This document separates the assets, connected accounts and publishing paths that have actually been verified from features that still need setup or approval.

## 1. Central media source

- DiggerMan artwork and promotional graphics are indexed in `media/asset-library.json`.
- Public media delivery uses Cloudinary HTTPS URLs.
- Existing Cloudinary references are preserved; the library is add-only.
- The existing catalogue promo MP4 remains `review_required` pending a visual, audio, claim and rights review.
- Local-only MP4 candidates remain on the Acer and must not be treated as CDN-ready.

## 2. Connected publishing accounts discovered in Windsor.ai

| Platform | Connected account(s) | Available organic actions | Constraints / readiness |
| --- | --- | --- | --- |
| Facebook Pages | DiggerMan; The Kingpin Entertainment Pty Ltd | Text, image, multi-image, photo/video Story, video, Reel; scheduled feed posts; list scheduled posts | Connected. Use the correct artist vs company Page for each post. |
| Instagram | nhlakanipho_phakathi | Image, video/Reel, carousel, Story, comment/reply moderation actions | Connected Business/Creator account. Image feed posts require JPEG <=8 MB and supported aspect ratio; videos need public MP4/MOV URLs. |
| Threads | DiggerMan (nhlakanipho_phakathi) | Text post, image post, reply | Connected. Text posts are limited to 500 characters. |
| TikTok | DiggerMan | Video publishing | Connected, but Windsor reports posts remain private until its TikTok app is approved for public posting. Publishing is immediate, not scheduled. |
| YouTube | kingpinpkaytee@gmail.com | Upload video, update details, playlist actions | Connected. Upload action defaults to private; choose visibility explicitly and verify the correct channel / Brand Account. |
| LinkedIn | No organic account connected | Company-page text/image/document post actions are available on the connector | Not ready until an eligible company Page is connected. |

No posts were created by this audit.

## 3. Buffer and free-plan constraints

DiggerMan Hub is being wired to Buffer GraphQL for channel discovery and draft creation.

The current Buffer Free plan lists:
- Up to 3 connected channels.
- Up to 10 scheduled posts per channel at one time.
- 100 ideas.
- API access, with up to 1,000 requests per channel per month (up to 3,000 total).

The connected Windsor account map includes more than three possible publishing destinations (two Facebook Pages plus Instagram, Threads, TikTok and YouTube). Therefore the free Buffer plan cannot be assumed to cover the entire network simultaneously. Do not upgrade as a default response. Use Buffer for a deliberately selected subset and retain direct native publishing paths where authorized and technically appropriate.

## 4. DiggerMan Hub implementation status

The current feature branch adds:
- A Media Library page backed by the existing media manifest.
- A Compose workflow that can discover Buffer channels and save image-backed or text-only drafts.
- Server-only Buffer API credentials.
- A separate bearer secret protecting the Hub's Buffer API routes.
- Draft-only behavior: `saveToDraft: true`. The Compose interface does not schedule or publish.

The feature branch is under draft PR #1. It has not been merged, deployed or locally build-tested yet.

## 5. Publishing controls

Before any public post:
1. Confirm the intended account (artist Page vs company Page).
2. Check artwork/video, caption, links, release status and rights.
3. For NO LOOKING BACK, treat 15 December 2026 as a target only until RouteNote confirms the delivery/release date.
4. Confirm platform-specific visibility, especially TikTok public-post approval and YouTube privacy.
5. Record the published post URL and result after the platform confirms success.

## 6. Recommended workflow split

- **DiggerMan Hub:** media library, campaign copy preparation and Buffer draft staging.
- **Windsor.ai connected actions:** direct posting only when an explicit, approved asset/caption/account combination is ready.
- **TikTok:** prepare videos and caption, but verify app approval and final visibility in TikTok.
- **YouTube:** upload with deliberate privacy setting; keep private until final title, description, rights and visibility are confirmed.
- **Analytics:** use connected Google Analytics 4 and Search Console for website discovery/traffic; do not treat them as Spotify listener analytics.
