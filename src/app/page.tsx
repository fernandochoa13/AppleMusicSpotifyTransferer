"use client";

import { useSpotify } from "@/hooks/use-spotify";
import { useAppleMusic } from "@/hooks/use-apple-music";
import { ServiceConnector } from "@/components/service-connector";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function Dashboard() {
  const spotify = useSpotify();
  const appleMusic = useAppleMusic();

  const bothConnected = spotify.connected && appleMusic.connected;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Connect your music services to start transferring playlists.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Connected Services</h3>

        <ServiceConnector
          name="Spotify"
          icon={
            <svg viewBox="0 0 24 24" className="h-8 w-8 fill-[#1DB954]">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
          }
          connected={spotify.connected}
          userName={spotify.user?.name}
          onConnect={spotify.login}
          onDisconnect={spotify.logout}
          color="bg-[#1DB954]"
        />

        <ServiceConnector
          name="Apple Music"
          icon={
            <svg viewBox="0 0 24 24" className="h-8 w-8 fill-[#FC3C44]">
              <path d="M23.994 6.124a9.23 9.23 0 0 0-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043A5.022 5.022 0 0 0 19.7.28a10.6 10.6 0 0 0-1.564-.15C17.497.073 16.86.04 16.223.04H7.78C7.143.04 6.506.07 5.87.13a10.6 10.6 0 0 0-1.564.15A5.022 5.022 0 0 0 2.43.891C1.31 1.624.565 2.625.25 3.934a9.23 9.23 0 0 0-.24 2.19C.003 6.64 0 7.16 0 7.68v8.64c0 .52.003 1.04.01 1.556a9.23 9.23 0 0 0 .24 2.19c.317 1.31 1.062 2.31 2.18 3.043a5.022 5.022 0 0 0 1.877.612c.52.08 1.043.13 1.564.15.636.06 1.273.09 1.91.09h8.444c.637 0 1.274-.03 1.91-.09.521-.02 1.043-.07 1.564-.15a5.022 5.022 0 0 0 1.877-.612c1.118-.733 1.863-1.733 2.18-3.043a9.23 9.23 0 0 0 .24-2.19c.007-.516.01-1.036.01-1.556V7.68c0-.52-.003-1.04-.01-1.556zM12 18.006a5.993 5.993 0 0 1-5.994-5.994 5.993 5.993 0 0 1 8.551-5.437l-.003-.002V4.59a.247.247 0 0 1 .2-.244l3.384-.672a.247.247 0 0 1 .294.242v8.088a5.993 5.993 0 0 1-6.432 5.993V18.006z" />
            </svg>
          }
          connected={appleMusic.connected}
          userName={appleMusic.user?.name}
          onConnect={appleMusic.login}
          onDisconnect={appleMusic.logout}
          color="bg-[#FC3C44]"
        />
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Quick Actions</h3>
        {bothConnected ? (
          <div className="space-y-3">
            <a href="/transfer">
              <Button size="lg" className="w-full">
                Start New Transfer
              </Button>
            </a>
            <p className="text-sm text-muted-foreground text-center">
              Both services connected — ready to transfer playlists!
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-6 text-center">
            <p className="text-muted-foreground">
              Connect both Spotify and Apple Music above to start transferring
              playlists.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
