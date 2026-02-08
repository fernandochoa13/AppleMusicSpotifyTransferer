import { NextResponse } from "next/server";
import { generateDeveloperToken } from "@/lib/apple-music/token";

export const runtime = "nodejs";

export async function GET() {
  try {
    const token = await generateDeveloperToken();
    return NextResponse.json({ token });
  } catch (err) {
    console.error("Apple Music token error:", err);
    return NextResponse.json(
      { error: "Failed to generate Apple Music developer token" },
      { status: 500 }
    );
  }
}
