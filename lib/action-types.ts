export type ActionResult<T = undefined> = {
  ok: boolean;
  error?: string;
  data?: T;
};

export type StudentInput = {
  name: string;
  nisn: string;
  classGroup: string;
  major: string;
  role: string;
  quote: string;
  image: string;
  instagramUrl?: string | null;
  portfolioUrl?: string | null;
  verification: "verified" | "pending";
};

export type AlbumInput = {
  title: string;
  category: string;
  dateISO: string;
  location: string;
  description: string;
  cover: string;
  photos: { url: string; caption: string }[];
  contributorIds: string[];
  status: "published" | "draft";
  featured: boolean;
};

export type ProfileInput = {
  name: string;
  nisn: string;
  classGroup: string;
  major: string;
  role: string;
  quote: string;
  instagram: string;
  email: string;
  portfolio: string;
  location: string;
  avatar: string;
  cover: string;
  avatarPosY: number;
  coverPosY: number;
};

export type PrivacyInput = {
  publicProfile: boolean;
  signatures: boolean;
  downloads: boolean;
  notifications: boolean;
};

export type FileInput = {
  name: string;
  category: "Foto" | "Dokumen";
  kind: "image" | "document";
  sizeBytes: number;
  url: string;
  storageKey?: string | null;
};
