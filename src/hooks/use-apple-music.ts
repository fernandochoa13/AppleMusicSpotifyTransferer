"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTransferStore } from "@/store/transfer-store";

declare global {
  interface Window {
    MusicKit: {
      configure: (config: {
        developerToken: string;
        app: { name: string; build: string };
      }) => Promise<MusicKitInstance>;
      getInstance: () => MusicKitInstance;
    };
  }
}

interface MusicKitInstance {
  authorize: () => Promise<string>;
  unauthorize: () => Promise<void>;
  isAuthorized: boolean;
  musicUserToken: string;
}

export function useAppleMusic() {
  const { appleMusic, setAppleMusicConnection } = useTransferStore();
  const musicKitRef = useRef<MusicKitInstance | null>(null);

  const loadMusicKit = useCallback(async (): Promise<MusicKitInstance | null> => {
    if (musicKitRef.current) return musicKitRef.current;

    // Check if MusicKit script is loaded
    if (!window.MusicKit) {
      // Load the MusicKit JS script
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://js-cdn.music.apple.com/musickit/v3/musickit.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load MusicKit JS"));
        document.head.appendChild(script);
      });

      // Wait for MusicKit to be available
      await new Promise<void>((resolve) => {
        const check = () => {
          if (window.MusicKit) resolve();
          else setTimeout(check, 100);
        };
        check();
      });
    }

    // Get developer token from our API
    const tokenRes = await fetch("/api/auth/apple/token");
    const { token } = await tokenRes.json();

    const instance = await window.MusicKit.configure({
      developerToken: token,
      app: { name: "Playlist Transfer", build: "1.0.0" },
    });

    musicKitRef.current = instance;
    return instance;
  }, []);

  const checkConnection = useCallback(async () => {
    try {
      const instance = await loadMusicKit();
      if (instance?.isAuthorized) {
        setAppleMusicConnection({
          connected: true,
          user: { name: "Apple Music User", image: null },
        });
      }
    } catch {
      // MusicKit not available or not configured — that's fine
    }
  }, [loadMusicKit, setAppleMusicConnection]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const login = useCallback(async () => {
    try {
      const instance = await loadMusicKit();
      if (!instance) throw new Error("MusicKit not available");

      await instance.authorize();

      setAppleMusicConnection({
        connected: true,
        user: { name: "Apple Music User", image: null },
      });
    } catch (err) {
      console.error("Apple Music auth error:", err);
    }
  }, [loadMusicKit, setAppleMusicConnection]);

  const logout = useCallback(async () => {
    try {
      const instance = musicKitRef.current;
      if (instance) {
        await instance.unauthorize();
      }
      setAppleMusicConnection({ connected: false });
    } catch {
      setAppleMusicConnection({ connected: false });
    }
  }, [setAppleMusicConnection]);

  const getUserToken = useCallback((): string | null => {
    return musicKitRef.current?.musicUserToken || null;
  }, []);

  return {
    connected: appleMusic.connected,
    user: appleMusic.user,
    login,
    logout,
    getUserToken,
    checkConnection,
  };
}
