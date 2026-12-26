import { createShareImage, getShareAlt, SHARE_SIZE } from "@/lib/share-image";

export const alt = getShareAlt(2026);
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return createShareImage(2026);
}
