import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { refreshAccessToken } from "@/lib/spotify/auth";
import { getPlaylistTracks, getLikedSongs } from "@/lib/spotify/client";
import { SpotifyTokens } from "@/lib/spotify/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { source, target, playlistIds } = await request.json();

    if (source !== "spotify" || target !== "apple_music") {
      return NextResponse.json(
        { error: "Only Spotify → Apple Music transfers are supported" },
        { status: 400 }
      );
    }

    if (!playlistIds || !Array.isArray(playlistIds) || playlistIds.length === 0) {
      return NextResponse.json(
        { error: "No playlists selected" },
        { status: 400 }
      );
    }

    // Get Spotify tokens
    const cookieStore = await cookies();
    const tokensCookie = cookieStore.get("spotify_tokens")?.value;
    if (!tokensCookie) {
      return NextResponse.json(
        { error: "Not authenticated with Spotify" },
        { status: 401 }
      );
    }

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

    const db = getDb();
    const transferIds: string[] = [];

    // Create transfer records for each playlist
    for (const playlistId of playlistIds) {
      const transferId = crypto.randomUUID();
      const isLikedSongs = playlistId === "liked_songs";

      // Fetch tracks from Spotify
      const tracks = isLikedSongs
        ? await getLikedSongs(tokens.access_token)
        : await getPlaylistTracks(tokens.access_token, playlistId);

      // Insert transfer record
      db.prepare(`
        INSERT INTO transfers (id, source_service, target_service, source_playlist_id, source_playlist_name, status, total_tracks)
        VALUES (?, ?, ?, ?, ?, 'queued', ?)
      `).run(
        transferId,
        "spotify",
        "apple_music",
        playlistId,
        isLikedSongs ? "Liked Songs" : playlistId,
        tracks.length
      );

      // Insert track records
      const insertTrack = db.prepare(`
        INSERT INTO transfer_tracks (id, transfer_id, source_track_name, source_artist, source_album, source_isrc, source_artwork_url, source_duration_ms, match_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `);

      const insertMany = db.transaction((tracksToInsert: typeof tracks) => {
        for (const track of tracksToInsert) {
          insertTrack.run(
            crypto.randomUUID(),
            transferId,
            track.name,
            track.artists.map((a) => a.name).join(", "),
            track.album.name,
            track.external_ids?.isrc || null,
            track.album.images?.[0]?.url || null,
            track.duration_ms
          );
        }
      });

      insertMany(tracks);
      transferIds.push(transferId);
    }

    return NextResponse.json({ transferIds });
  } catch (err) {
    console.error("Transfer error:", err);
    return NextResponse.json(
      { error: "Failed to create transfer" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const db = getDb();
    const transfers = db
      .prepare("SELECT * FROM transfers ORDER BY created_at DESC LIMIT 50")
      .all();
    return NextResponse.json({ transfers });
  } catch (err) {
    console.error("Error fetching transfers:", err);
    return NextResponse.json(
      { error: "Failed to fetch transfers" },
      { status: 500 }
    );
  }
}
