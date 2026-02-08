import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { refreshAccessToken } from "@/lib/spotify/auth";
import { getPlaylists, getLikedSongsCount } from "@/lib/spotify/client";
import { SpotifyTokens, SpotifyPlaylist } from "@/lib/spotify/types";

export const runtime = "nodejs";

async function getValidTokens(): Promise<SpotifyTokens | null> {
  const cookieStore = await cookies();
  const tokensCookie = cookieStore.get("spotify_tokens")?.value;
  if (!tokensCookie) return null;

  let tokens: SpotifyTokens = JSON.parse(tokensCookie);

  if (tokens.expires_at < Date.now() + 60_000) {
    tokens = await refreshAccessToken(tokens.refresh_token);
    cookieStore.set("spotify_tokens", JSON.stringify(tokens), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
      sameSite: "lax",
    });
  }

  return tokens;
}

export async function GET() {
  try {
    const tokens = await getValidTokens();
    if (!tokens) {
      return NextResponse.json(
        { error: "Not authenticated with Spotify" },
        { status: 401 }
      );
    }

    const [playlists, likedSongsCount] = await Promise.all([
      getPlaylists(tokens.access_token),
      getLikedSongsCount(tokens.access_token),
    ]);

    // Add "Liked Songs" as a special pseudo-playlist
    const likedSongs: SpotifyPlaylist = {
      id: "liked_songs",
      name: "Liked Songs",
      description: "Your liked songs on Spotify",
      images: [],
      tracks: { total: likedSongsCount },
      owner: { display_name: "You" },
      is_liked_songs: true,
    };

    return NextResponse.json({
      playlists: [likedSongs, ...playlists],
    });
  } catch (err) {
    console.error("Error fetching Spotify playlists:", err);
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    );
  }
}
