export type TransferStatus = "queued" | "processing" | "completed" | "failed";
export type MatchStatus = "pending" | "matched_isrc" | "matched_fuzzy" | "unmatched" | "matched_manual" | "skipped";

export interface Transfer {
  id: string;
  source_service: "spotify" | "apple_music";
  target_service: "spotify" | "apple_music";
  source_playlist_id: string;
  source_playlist_name: string;
  target_playlist_id: string | null;
  status: TransferStatus;
  total_tracks: number;
  matched_tracks: number;
  failed_tracks: number;
  created_at: string;
  completed_at: string | null;
}

export interface TransferTrack {
  id: string;
  transfer_id: string;
  source_track_name: string;
  source_artist: string;
  source_album: string;
  source_isrc: string | null;
  source_artwork_url: string | null;
  source_duration_ms: number;
  target_track_id: string | null;
  target_track_name: string | null;
  target_artist: string | null;
  target_artwork_url: string | null;
  match_status: MatchStatus;
  match_method: string | null;
}
