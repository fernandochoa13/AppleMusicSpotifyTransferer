import { searchByISRC, searchByText } from "@/lib/apple-music/client";
import { AppleMusicSong } from "@/lib/apple-music/types";
import { MatchStatus } from "@/lib/transfer/types";

interface MatchResult {
  song: AppleMusicSong | null;
  status: MatchStatus;
  method: string | null;
}

function normalizeString(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stringSimilarity(a: string, b: string): number {
  const na = normalizeString(a);
  const nb = normalizeString(b);
  if (na === nb) return 1;

  // Check if one contains the other
  if (na.includes(nb) || nb.includes(na)) return 0.85;

  // Simple word overlap similarity
  const wordsA = new Set(na.split(" "));
  const wordsB = new Set(nb.split(" "));
  const intersection = new Set([...wordsA].filter((w) => wordsB.has(w)));
  const union = new Set([...wordsA, ...wordsB]);
  return intersection.size / union.size;
}

export async function matchTrack(
  trackName: string,
  artistName: string,
  albumName: string,
  isrc: string | null,
  durationMs: number,
  storefront: string,
  developerToken: string,
  userToken: string
): Promise<MatchResult> {
  // Strategy 1: ISRC match (most reliable)
  if (isrc) {
    const isrcMatch = await searchByISRC(
      isrc,
      storefront,
      developerToken,
      userToken
    );

    if (isrcMatch) {
      return {
        song: isrcMatch,
        status: "matched_isrc",
        method: "isrc",
      };
    }
  }

  // Strategy 2: Text search with fuzzy matching
  const query = `${trackName} ${artistName}`;
  const candidates = await searchByText(
    query,
    storefront,
    developerToken,
    userToken
  );

  if (candidates.length === 0) {
    return { song: null, status: "unmatched", method: null };
  }

  // Score each candidate
  let bestMatch: AppleMusicSong | null = null;
  let bestScore = 0;

  for (const candidate of candidates) {
    let score = 0;

    // Track name similarity (weighted highest)
    const nameSim = stringSimilarity(trackName, candidate.attributes.name);
    score += nameSim * 40;

    // Artist similarity
    const artistSim = stringSimilarity(
      artistName,
      candidate.attributes.artistName
    );
    score += artistSim * 35;

    // Duration match (within 5 seconds = full points)
    const durationDiff = Math.abs(
      durationMs - candidate.attributes.durationInMillis
    );
    if (durationDiff < 5000) {
      score += 15;
    } else if (durationDiff < 15000) {
      score += 10;
    } else if (durationDiff < 30000) {
      score += 5;
    }

    // Album name similarity (bonus)
    const albumSim = stringSimilarity(
      albumName,
      candidate.attributes.albumName
    );
    score += albumSim * 10;

    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }

  // Require a minimum confidence threshold
  if (bestScore >= 60 && bestMatch) {
    return {
      song: bestMatch,
      status: "matched_fuzzy",
      method: `fuzzy (score: ${Math.round(bestScore)})`,
    };
  }

  return { song: null, status: "unmatched", method: null };
}
