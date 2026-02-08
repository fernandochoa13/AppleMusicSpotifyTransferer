"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SpotifyPlaylist } from "@/lib/spotify/types";

interface PlaylistSelectorProps {
  onTransfer: (playlistIds: string[]) => void;
  disabled?: boolean;
}

export function PlaylistSelector({ onTransfer, disabled }: PlaylistSelectorProps) {
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlaylists() {
      try {
        const res = await fetch("/api/playlists/spotify");
        if (!res.ok) throw new Error("Failed to fetch playlists");
        const data = await res.json();
        setPlaylists(data.playlists);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load playlists");
      } finally {
        setLoading(false);
      }
    }
    fetchPlaylists();
  }, []);

  const togglePlaylist = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Select Playlists to Transfer</h2>
        <span className="text-sm text-muted-foreground">
          {selected.size} selected
        </span>
      </div>

      <ScrollArea className="h-[400px] rounded-md border">
        <div className="p-4 space-y-2">
          {playlists.map((playlist) => (
            <Card
              key={playlist.id}
              className={`cursor-pointer transition-colors hover:bg-accent/50 ${
                selected.has(playlist.id) ? "border-primary bg-accent/30" : ""
              }`}
              onClick={() => togglePlaylist(playlist.id)}
            >
              <CardContent className="flex items-center gap-3 py-3">
                <Checkbox
                  checked={selected.has(playlist.id)}
                  onCheckedChange={() => togglePlaylist(playlist.id)}
                />
                <div className="h-12 w-12 rounded bg-muted flex items-center justify-center overflow-hidden shrink-0">
                  {playlist.images?.[0] ? (
                    <img
                      src={playlist.images[0].url}
                      alt={playlist.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xl">
                      {playlist.is_liked_songs ? "❤️" : "🎵"}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{playlist.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {playlist.tracks.total} tracks
                    {playlist.owner && !playlist.is_liked_songs && (
                      <> &middot; {playlist.owner.display_name}</>
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      <Button
        onClick={() => onTransfer(Array.from(selected))}
        disabled={selected.size === 0 || disabled}
        className="w-full"
        size="lg"
      >
        Transfer {selected.size > 0 ? `${selected.size} Playlist${selected.size > 1 ? "s" : ""}` : "Selected"} to Apple Music
      </Button>
    </div>
  );
}
