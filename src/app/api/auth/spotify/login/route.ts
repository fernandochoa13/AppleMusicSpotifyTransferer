import { NextResponse } from "next/server";
import { generatePKCE, buildAuthUrl } from "@/lib/spotify/auth";
import { cookies } from "next/headers";

export async function GET() {
  const { codeVerifier, codeChallenge } = await generatePKCE();
  const state = crypto.randomUUID();

  const cookieStore = await cookies();

  // Store code verifier and state in cookies for the callback
  cookieStore.set("spotify_code_verifier", codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 600, // 10 minutes
    path: "/",
    sameSite: "lax",
  });

  cookieStore.set("spotify_auth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 600,
    path: "/",
    sameSite: "lax",
  });

  const authUrl = buildAuthUrl(codeChallenge, state);
  return NextResponse.redirect(authUrl);
}
