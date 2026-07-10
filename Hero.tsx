export interface Folder {
  id: string;
  name: string;
  createdAt: string;
  coverImage?: string;
}

export interface Picture {
  id: string;
  name: string;
  fileName: string; // File name in uploads or absolute URL for demo
  folderId: string; // Empty string if in root
  fileSize: string;
  resolution: string;
  createdAt: string;
  downloads: number;
  isFavorite: boolean;
}

export interface DownloadEvent {
  id: string;
  pictureId: string;
  pictureName: string;
  timestamp: string;
}

export interface AppData {
  folders: Folder[];
  pictures: Picture[];
  downloadsHistory: DownloadEvent[];
}

export interface Statistics {
  totalPictures: number;
  totalFolders: number;
  totalDownloads: number;
  recentUploads: Picture[];
  popularDownloads: Picture[];
}
