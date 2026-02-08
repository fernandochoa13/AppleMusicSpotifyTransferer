import { AppleMusicSong, AppleMusicSearchResults } from "./types";

const API_BASE = "https://api.music.apple.com/v1";

async function appleMusicFetch<T>(
  endpoint: string,
  developerToken: string,
  userToken: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${developerToken}`,
      "Music-User-Token": userToken,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (response.status === 429) {
    const retryAfter = parseInt(response.headers.get("Retry-After") || "3");
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    return appleMusicFetch(endpoint, developerToken, userToken, options);
  }

  if (!response.ok) {
    throw new Error(
      `Apple Music API error: ${response.status} ${await response.text()}`
    );
  }

  return response.json();
}

export async function searchByISRC(
  isrc: string,
  storefront: string,
  developerToken: string,
  userToken: string
): Promise<AppleMusicSong | null> {
  try {
    const result = await appleMusicFetch<{ data: AppleMusicSong[] }>(
      `/catalog/${storefront}/songs?filter[isrc]=${isrc}`,
      developerToken,
      userToken
    );
    return result.data?.[0] || null;
  } catch {
    return null;
  }
}

export async function searchByText(
  query: string,
  storefront: string,
  developerToken: string,
  userToken: string
): Promise<AppleMusicSong[]> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const result = await appleMusicFetch<{ results: AppleMusicSearchResults }>(
      `/catalog/${storefront}/search?term=${encodedQuery}&types=songs&limit=10`,
      developerToken,
      userToken
    );
    return result.results?.songs?.data || [];
  } catch {
    return [];
  }
}

export async function createPlaylist(
  name: string,
  description: string,
  developerToken: string,
  userToken: string
): Promise<string> {
  const result = await appleMusicFetch<{ data: [{ id: string }] }>(
    "/me/library/playlists",
    developerToken,
    userToken,
    {
      method: "POST",
      body: JSON.stringify({
        attributes: { name, description },
      }),
    }
  );
  return result.data[0].id;
}

export async function addTracksToPlaylist(
  playlistId: string,
  trackIds: string[],
  developerToken: string,
  userToken: string
): Promise<void> {
  // Apple Music allows adding tracks in batches
  const batchSize = 100;
  for (let i = 0; i < trackIds.length; i += batchSize) {
    const batch = trackIds.slice(i, i + batchSize);
    await appleMusicFetch(
      `/me/library/playlists/${playlistId}/tracks`,
      developerToken,
      userToken,
      {
        method: "POST",
        body: JSON.stringify({
          data: batch.map((id) => ({
            id,
            type: "songs",
          })),
        }),
      }
    );

    // Respect rate limits between batch operations
    if (i + batchSize < trackIds.length) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

export async function getUserStorefront(
  developerToken: string,
  userToken: string
): Promise<string> {
  try {
    const result = await appleMusicFetch<{
      data: [{ id: string }];
    }>("/me/storefront", developerToken, userToken);
    return result.data[0].id;
  } catch {
    return "us"; // Default fallback
  }
}
