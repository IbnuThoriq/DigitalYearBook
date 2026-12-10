export type StudentSummary = {
  id: string;
  nisn: string;
  name: string;
  classGroup: string;
  major: string;
  role: string;
  quote: string;
  image: string;
  avatarPosY?: number;
  instagramUrl?: string;
  portfolioUrl?: string;
  verification?: "verified" | "pending";
};

export type AlbumPhotoItem = {
  src: string;
  caption: string;
};

export type AlbumSummary = {
  id: string;
  title: string;
  jp: string;
  category: string;
  date: string;
  dateISO: string;
  location: string;
  description: string;
  cover: string;
  photoCount: number;
  photos: AlbumPhotoItem[];
  contributorIds: string[];
  featured: boolean;
};

export type AlbumDetailData = AlbumSummary & {
  contributors: StudentSummary[];
};

export type AdminStudentView = StudentSummary & {
  verification: "verified" | "pending";
};

export type AdminAlbumView = AlbumSummary & {
  status: "published" | "draft";
};

export type SignatureEntryView = {
  id: string;
  name: string;
  classGroup: string;
  message: string;
  toStudentId?: string;
  toName?: string;
  targetNisn?: string;
  dateLabel: string;
};

export type EditableProfile = {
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

export type ManagedFileItem = {
  id: string;
  name: string;
  category: "Foto" | "Dokumen";
  kind: "image" | "document";
  sizeBytes: number;
  date: string;
  src?: string;
};

export type PrivacySettingsData = {
  publicProfile: boolean;
  signatures: boolean;
  downloads: boolean;
  notifications: boolean;
};

export const SIGNATURE_MIN_LENGTH = 10;
export const SIGNATURE_MAX_LENGTH = 280;

export const ALBUM_CATEGORIES = [
  "Wisuda",
  "Perjalanan",
  "Olahraga",
  "Seni",
  "Akademik",
  "Sosial",
] as const;

export type AlbumCategory = (typeof ALBUM_CATEGORIES)[number];


