import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { refreshAccessToken } from "@/lib/spotify/auth";
import { SpotifyTokens } from "@/lib/spotify/types";

export async function GET() {
  const cookieStore = await cookies();
  const tokensCookie = cookieStore.get("spotify_tokens")?.value;

  if (!tokensCookie) {
    return NextResponse.json({ connected: false });
  }

  try {
    let tokens: SpotifyTokens = JSON.parse(tokensCookie);

    // Check if token is expired (with 60s buffer)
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

    // Verify token works by fetching user profile
    const profileRes = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!profileRes.ok) {
      return NextResponse.json({ connected: false });
    }

    const profile = await profileRes.json();
    return NextResponse.json({
      connected: true,
      user: {
        name: profile.display_name,
        image: profile.images?.[0]?.url || null,
      },
    });
  } catch {
    return NextResponse.json({ connected: false });
  }
}
