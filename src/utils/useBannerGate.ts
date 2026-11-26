/**
 * Banner gate hook: banners now render immediately on entry and remain visible
 * across all network conditions (image dimensions are still adapted via Cloudinary/CSS).
 */
export function useDelayedBannerGate(_resetKey?: string | number | boolean | null, _delayMs = 0): boolean {
  return true;
}
