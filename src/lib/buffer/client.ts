/**
 * Buffer GraphQL integration.
 * API keys are server-only and must never be exposed to browser code.
 * This module creates drafts only; scheduling and publishing remain explicit
 * actions inside Buffer until a separate, authenticated workflow is approved.
 */

const BUFFER_API_URL = "https://api.buffer.com";

export type BufferChannel = {
  id: string;
  name: string;
  displayName?: string | null;
  service: string;
  type: string;
  avatar?: string | null;
  isQueuePaused?: boolean;
  isDisconnected?: boolean;
  isLocked?: boolean;
  hasActiveMemberDevice?: boolean;
};

type GraphQLError = { message?: string };
type GraphQLResponse<T> = { data?: T; errors?: GraphQLError[] };

function getApiKey(): string | null {
  return process.env.BUFFER_API_KEY?.trim() || null;
}

function getOrganizationId(): string | null {
  return process.env.BUFFER_ORG_ID?.trim() || null;
}

async function bufferGraphQL<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("BUFFER_API_KEY is not configured on the server.");

  const response = await fetch(BUFFER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  const payload = (await response.json().catch(() => null)) as GraphQLResponse<T> | null;
  if (!response.ok) {
    throw new Error(`Buffer API request failed (${response.status}).`);
  }
  if (!payload) throw new Error("Buffer API returned an unreadable response.");
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message || "Unknown GraphQL error").join("; "));
  }
  if (!payload.data) throw new Error("Buffer API response did not contain data.");
  return payload.data;
}

export function isBufferConfigured(): boolean {
  return Boolean(getApiKey() && getOrganizationId());
}

export async function getChannels(): Promise<BufferChannel[]> {
  const organizationId = getOrganizationId();
  if (!organizationId) throw new Error("BUFFER_ORG_ID is not configured on the server.");

  const query = `
    query GetChannels($organizationId: OrganizationId!) {
      channels(input: { organizationId: $organizationId }) {
        id
        name
        displayName
        service
        type
        avatar
        isQueuePaused
        isDisconnected
        isLocked
        hasActiveMemberDevice
      }
    }
  `;

  const data = await bufferGraphQL<{ channels: BufferChannel[] }>(query, { organizationId });
  return data.channels ?? [];
}

export type DraftAsset = {
  type: "image" | "video";
  url: string;
};

export async function createDraftPost(params: {
  channelId: string;
  text: string;
  asset?: DraftAsset;
}): Promise<{ id: string; text: string; dueAt?: string | null }> {
  const channelId = params.channelId.trim();
  const text = params.text.trim();
  if (!channelId) throw new Error("Choose a Buffer channel.");
  if (!text) throw new Error("Post text cannot be empty.");

  const channels = await getChannels();
  const channel = channels.find((item) => item.id === channelId);
  if (!channel) throw new Error("The selected channel is not available in this Buffer organization.");
  if (channel.isDisconnected || channel.isLocked) {
    throw new Error("This Buffer channel is disconnected or locked and cannot accept drafts.");
  }

  // Buffer requires notification publishing for Instagram personal profiles
  // and Facebook Groups. Other channel types use automatic publishing by default.
  const service = channel.service.toLowerCase();
  const channelType = channel.type.toLowerCase();
  const schedulingType =
    (service === "instagram" && channelType === "profile") ||
    (service === "facebook" && channelType === "group")
      ? "notification"
      : "automatic";

  const assets = params.asset
    ? params.asset.type === "image"
      ? [{ image: { url: params.asset.url } }]
      : [{ video: { url: params.asset.url } }]
    : [];

  const mutation = `
    mutation CreateDraftPost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post {
            id
            text
            dueAt
          }
        }
        ... on MutationError {
          message
        }
      }
    }
  `;

  const input: Record<string, unknown> = {
    channelId,
    text,
    schedulingType,
    mode: "addToQueue",
    saveToDraft: true,
  };
  if (assets.length) input.assets = assets;

  const data = await bufferGraphQL<{
    createPost: {
      post?: { id: string; text: string; dueAt?: string | null };
      message?: string;
    };
  }>(mutation, { input });

  if (data.createPost.message) throw new Error(data.createPost.message);
  if (!data.createPost.post) throw new Error("Buffer did not confirm draft creation.");
  return data.createPost.post;
}
