import { SpotifyPlaylist, SpotifyTrack, SpotifyPaginatedResponse } from "./types";

const API_BASE = "https://api.spotify.com/v1";

async function spotifyFetch<T>(
  endpoint: string,
  accessToken: string
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (response.status === 429) {
    const retryAfter = parseInt(response.headers.get("Retry-After") || "3");
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    return spotifyFetch(endpoint, accessToken);
  }

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

export async function getPlaylists(
  accessToken: string
): Promise<SpotifyPlaylist[]> {
  const playlists: SpotifyPlaylist[] = [];
  let offset = 0;
  const limit = 50;

  while (true) {
    const page = await spotifyFetch<SpotifyPaginatedResponse<SpotifyPlaylist>>(
      `/me/playlists?limit=${limit}&offset=${offset}`,
      accessToken
    );
    playlists.push(...page.items);
    if (!page.next) break;
    offset += limit;
  }

  return playlists;
}

export async function getLikedSongsCount(
  accessToken: string
): Promise<number> {
  const page = await spotifyFetch<SpotifyPaginatedResponse<{ track: SpotifyTrack }>>(
    "/me/tracks?limit=1&offset=0",
    accessToken
  );
  return page.total;
}

export async function getPlaylistTracks(
  accessToken: string,
  playlistId: string
): Promise<SpotifyTrack[]> {
  const tracks: SpotifyTrack[] = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const page = await spotifyFetch<
      SpotifyPaginatedResponse<{ track: SpotifyTrack }>
    >(`/playlists/${playlistId}/tracks?limit=${limit}&offset=${offset}`, accessToken);

    for (const item of page.items) {
      if (item.track && item.track.id) {
        tracks.push(item.track);
      }
    }

    if (!page.next) break;
    offset += limit;
  }

  return tracks;
}

export async function getLikedSongs(
  accessToken: string
): Promise<SpotifyTrack[]> {
  const tracks: SpotifyTrack[] = [];
  let offset = 0;
  const limit = 50;

  while (true) {
    const page = await spotifyFetch<
      SpotifyPaginatedResponse<{ track: SpotifyTrack }>
    >(`/me/tracks?limit=${limit}&offset=${offset}`, accessToken);

    for (const item of page.items) {
      if (item.track && item.track.id) {
        tracks.push(item.track);
      }
    }

    if (!page.next) break;
    offset += limit;
  }

  return tracks;
}
