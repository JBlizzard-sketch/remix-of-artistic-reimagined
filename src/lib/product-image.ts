const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Resolves a product image_url to a displayable src.
 * - Full URLs (storage uploads) are returned as-is.
 * - Simple filenames fall back to /images/<filename>.
 */
export function getProductImageUrl(imageUrl: string | null | undefined): string {
  if (!imageUrl) return "/placeholder.svg";
  if (imageUrl.startsWith("http")) return imageUrl;
  // Storage path (e.g. "product-images/abc.jpg")
  if (imageUrl.startsWith("product-images/")) {
    return `${SUPABASE_URL}/storage/v1/object/public/${imageUrl}`;
  }
  return `/images/${imageUrl}`;
}
