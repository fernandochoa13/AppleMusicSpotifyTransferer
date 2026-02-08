import { create } from "zustand";

interface ServiceConnection {
  connected: boolean;
  user?: { name: string; image: string | null };
}

interface TransferStore {
  spotify: ServiceConnection;
  appleMusic: ServiceConnection;
  setSpotifyConnection: (conn: ServiceConnection) => void;
  setAppleMusicConnection: (conn: ServiceConnection) => void;
}

export const useTransferStore = create<TransferStore>((set) => ({
  spotify: { connected: false },
  appleMusic: { connected: false },
  setSpotifyConnection: (conn) => set({ spotify: conn }),
  setAppleMusicConnection: (conn) => set({ appleMusic: conn }),
}));
