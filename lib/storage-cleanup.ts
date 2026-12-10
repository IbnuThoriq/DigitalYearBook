import { createAdminClient } from "./supabase/admin";

const STORAGE_BUCKETS = ["avatars", "album-photos", "kelola-files"] as const;

function parseStorageUrl(url: string) {
  try {
    const parsed = new URL(url);
    const marker = "/storage/v1/object/";
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return null;

    const parts = parsed.pathname.slice(index + marker.length).split("/");
    if (parts.length < 3) return null;

    const [kind, bucket, ...pathParts] = parts;
    if (kind !== "public" && kind !== "sign") return null;
    if (!(STORAGE_BUCKETS as readonly string[]).includes(bucket)) return null;

    const path = decodeURIComponent(pathParts.join("/"));
    return path ? { bucket, path } : null;
  } catch {
    return null;
  }
}

/**
 * Hapus objek storage berdasarkan URL publiknya. URL luar (mis. Google)
 * dilewati. Kegagalan hanya dicatat — pemanggil menjalankan ini setelah
 * perubahan database berhasil, jadi kegagalan storage tidak boleh
 * menggagalkan aksi yang sudah terlanjur tersimpan.
 */
export async function removeStorageUrls(
  urls: Array<string | null | undefined>,
): Promise<void> {
  const byBucket = new Map<string, string[]>();

  for (const url of urls) {
    if (!url) continue;
    const parsed = parseStorageUrl(url);
    if (!parsed) continue;
    const paths = byBucket.get(parsed.bucket) ?? [];
    if (!paths.includes(parsed.path)) paths.push(parsed.path);
    byBucket.set(parsed.bucket, paths);
  }

  if (byBucket.size === 0) return;

  try {
    const admin = createAdminClient();
    for (const [bucket, paths] of byBucket) {
      const { error } = await admin.storage.from(bucket).remove(paths);
      if (error) {
        console.error(`Gagal menghapus objek storage ${bucket}:`, error.message);
      }
    }
  } catch (error) {
    console.error(
      "Gagal membersihkan storage:",
      error instanceof Error ? error.message : error,
    );
  }
}

/** Hapus objek storage berdasarkan bucket + storage key langsung. */
export async function removeStorageKeys(
  bucket: string,
  keys: Array<string | null | undefined>,
): Promise<void> {
  const paths = keys.filter((key): key is string => Boolean(key));
  if (paths.length === 0) return;

  try {
    const admin = createAdminClient();
    const { error } = await admin.storage.from(bucket).remove(paths);
    if (error) {
      console.error(`Gagal menghapus objek storage ${bucket}:`, error.message);
    }
  } catch (error) {
    console.error(
      "Gagal membersihkan storage:",
      error instanceof Error ? error.message : error,
    );
  }
}
