export interface AppleMusicTokens {
  developer_token: string;
  user_token: string;
}

export interface AppleMusicSong {
  id: string;
  type: "songs";
  attributes: {
    name: string;
    artistName: string;
    albumName: string;
    durationInMillis: number;
    isrc?: string;
    artwork: {
      url: string;
      width: number;
      height: number;
    };
  };
}

export interface AppleMusicPlaylist {
  id: string;
  type: "library-playlists";
  attributes: {
    name: string;
    description?: { standard: string };
    canEdit: boolean;
    dateAdded: string;
  };
}

export interface AppleMusicSearchResults {
  songs?: {
    data: AppleMusicSong[];
  };
}

export interface AppleMusicCatalogResponse<T> {
  data: T[];
  next?: string;
}
