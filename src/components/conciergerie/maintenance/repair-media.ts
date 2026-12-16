/** Repair media (photos and short videos) shared by the manager, worker and owner screens. */

/** Largest repair video the backend accepts (app/services/files.py MAX_VIDEO_SIZE_BYTES). */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/** True for a repair video (as opposed to a photo). */
export function isVideoMedia(media: { mime?: string | null }): boolean {
  return Boolean(media.mime?.startsWith("video/"));
}

/**
 * Splits picked files into the repair media we accept (photos, and videos up to
 * MAX_VIDEO_BYTES) and how many videos were dropped for being too large.
 */
export function pickRepairMedia(list: FileList | File[]): { files: File[]; tooLarge: number } {
  const files: File[] = [];
  let tooLarge = 0;
  for (const file of list) {
    if (file.type.startsWith("image/")) files.push(file);
    else if (file.type.startsWith("video/")) {
      if (file.size > MAX_VIDEO_BYTES) tooLarge += 1;
      else files.push(file);
    }
  }
  return { files, tooLarge };
}

/** What a repair media file input accepts. */
export const REPAIR_MEDIA_ACCEPT = "image/*,video/mp4,video/quicktime,video/webm";
