"use client";

import { useSpotify } from "@/hooks/use-spotify";
import { useAppleMusic } from "@/hooks/use-apple-music";
import { PlaylistSelector } from "@/components/playlist-selector";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function TransferPage() {
  const spotify = useSpotify();
  const appleMusic = useAppleMusic();
  const [transferring, setTransferring] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    transferIds?: string[];
  } | null>(null);

  const bothConnected = spotify.connected && appleMusic.connected;

  const handleTransfer = async (playlistIds: string[]) => {
    setTransferring(true);
    setResult(null);

    try {
      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "spotify",
          target: "apple_music",
          playlistIds,
        }),
      });

      if (!res.ok) throw new Error("Transfer failed to start");

      const data = await res.json();
      setResult({
        success: true,
        message: `Transfer started for ${playlistIds.length} playlist(s)!`,
        transferIds: data.transferIds,
      });
    } catch (err) {
      setResult({
        success: false,
        message: err instanceof Error ? err.message : "Transfer failed",
      });
    } finally {
      setTransferring(false);
    }
  };

  if (!bothConnected) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-4 py-12">
        <h2 className="text-2xl font-bold">Connect Your Services</h2>
        <p className="text-muted-foreground">
          You need to connect both Spotify and Apple Music before transferring.
        </p>
        <a href="/">
          <Button>Go to Dashboard</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Transfer</h2>
        <p className="text-muted-foreground">
          Select playlists from Spotify to transfer to Apple Music.
        </p>
      </div>

      {result && (
        <div
          className={`rounded-lg p-4 ${
            result.success
              ? "bg-green-50 text-green-800 border border-green-200 dark:bg-green-950 dark:text-green-200 dark:border-green-800"
              : "bg-red-50 text-red-800 border border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800"
          }`}
        >
          {result.message}
        </div>
      )}

      <PlaylistSelector onTransfer={handleTransfer} disabled={transferring} />
    </div>
  );
}
