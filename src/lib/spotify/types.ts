export interface SpotifyTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  images: { url: string; width: number; height: number }[];
  tracks: { total: number };
  owner: { display_name: string };
  is_liked_songs?: boolean;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    album_type: "album" | "single" | "compilation";
    images: { url: string; width: number; height: number }[];
    artists: { id: string; name: string }[];
  };
  duration_ms: number;
  external_ids: { isrc?: string };
  uri: string;
}

export interface SpotifyPaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  next: string | null;
}
