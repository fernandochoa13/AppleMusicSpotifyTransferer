"use client";

import { useCallback, useEffect } from "react";
import { useTransferStore } from "@/store/transfer-store";

export function useSpotify() {
  const { spotify, setSpotifyConnection } = useTransferStore();

  const checkConnection = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/spotify/status");
      const data = await res.json();
      setSpotifyConnection({
        connected: data.connected,
        user: data.user,
      });
    } catch {
      setSpotifyConnection({ connected: false });
    }
  }, [setSpotifyConnection]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const login = useCallback(() => {
    window.location.href = "/api/auth/spotify/login";
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/spotify/logout", { method: "POST" });
    setSpotifyConnection({ connected: false });
  }, [setSpotifyConnection]);

  return {
    connected: spotify.connected,
    user: spotify.user,
    login,
    logout,
    checkConnection,
  };
}
