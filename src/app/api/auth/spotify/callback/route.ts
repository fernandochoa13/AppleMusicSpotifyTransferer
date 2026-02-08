import { NextRequest, NextResponse } from "next/server";
import { exchangeCode } from "@/lib/spotify/auth";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const cookieStore = await cookies();
  const storedState = cookieStore.get("spotify_auth_state")?.value;
  const codeVerifier = cookieStore.get("spotify_code_verifier")?.value;

  // Clean up auth cookies
  cookieStore.delete("spotify_auth_state");
  cookieStore.delete("spotify_code_verifier");

  if (error) {
    return NextResponse.redirect(
      new URL(`/?error=spotify_${error}`, process.env.NEXT_PUBLIC_BASE_URL!)
    );
  }

  if (!code || !state || state !== storedState || !codeVerifier) {
    return NextResponse.redirect(
      new URL("/?error=spotify_state_mismatch", process.env.NEXT_PUBLIC_BASE_URL!)
    );
  }

  try {
    const tokens = await exchangeCode(code, codeVerifier);

    // Store tokens in an HTTP-only cookie
    cookieStore.set("spotify_tokens", JSON.stringify(tokens), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
      sameSite: "lax",
    });

    return NextResponse.redirect(
      new URL("/?spotify=connected", process.env.NEXT_PUBLIC_BASE_URL!)
    );
  } catch (err) {
    console.error("Spotify callback error:", err);
    return NextResponse.redirect(
      new URL("/?error=spotify_token_exchange", process.env.NEXT_PUBLIC_BASE_URL!)
    );
  }
}
