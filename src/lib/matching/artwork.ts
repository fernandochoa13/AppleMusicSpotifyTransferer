import { AppleMusicSong } from "@/lib/apple-music/types";
import { searchByText } from "@/lib/apple-music/client";

/**
 * Resolves the best artwork for a matched track.
 * Prioritizes artwork from the original artist's album over compilations.
 */
export async function resolveArtwork(
  matchedSong: AppleMusicSong,
  originalArtistName: string,
  storefront: string,
  developerToken: string,
  userToken: string
): Promise<string> {
  const artworkUrl = matchedSong.attributes.artwork.url;
  const formattedUrl = artworkUrl
    .replace("{w}", "600")
    .replace("{h}", "600");

  // Check if the matched song's album is by the original artist
  const matchedArtist = matchedSong.attributes.artistName.toLowerCase();
  const originalArtist = originalArtistName.toLowerCase();

  if (
    matchedArtist.includes(originalArtist) ||
    originalArtist.includes(matchedArtist)
  ) {
    return formattedUrl;
  }

  // The match is from a compilation — try to find the artist's own version
  try {
    const query = `${matchedSong.attributes.name} ${originalArtistName}`;
    const results = await searchByText(
      query,
      storefront,
      developerToken,
      userToken
    );

    for (const result of results) {
      const resultArtist = result.attributes.artistName.toLowerCase();
      if (
        resultArtist.includes(originalArtist) ||
        originalArtist.includes(resultArtist)
      ) {
        return result.attributes.artwork.url
          .replace("{w}", "600")
          .replace("{h}", "600");
      }
    }
  } catch {
    // Fall through to default
  }

  return formattedUrl;
}
