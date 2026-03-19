import { useState, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProductImageUrl } from "@/lib/product-image";
import { Badge } from "@/components/ui/badge";

interface ProductGalleryProps {
  images: { id: string; image_url: string; display_order: number }[];
  fallbackImage?: string | null;
  badge?: string | null;
  productName: string;
}

export const ProductGallery = ({ images, fallbackImage, badge, productName }: ProductGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const minSwipeDistance = 50;

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart.current || !touchEnd.current) return;
    const distance = touchStart.current - touchEnd.current;
    if (Math.abs(distance) >= minSwipeDistance) {
      if (distance > 0) {
        setActiveIndex(prev => Math.min(prev + 1, (images.length > 0 ? images.length : fallbackImage ? 1 : 0) - 1));
      } else {
        setActiveIndex(prev => Math.max(prev - 1, 0));
      }
    }
  }, [images.length, fallbackImage]);

  // Build list: use gallery images if available, otherwise fall back to main image
  const galleryImages = images.length > 0
    ? images.sort((a, b) => a.display_order - b.display_order).map(i => i.image_url)
    : fallbackImage ? [fallbackImage] : [];

  if (galleryImages.length === 0) {
    return (
      <div className="aspect-[3/4] sm:aspect-square bg-muted flex items-center justify-center">
        <img src="/placeholder.svg" alt={productName} className="w-1/2 opacity-40" />
      </div>
    );
  }

  const currentSrc = getProductImageUrl(galleryImages[activeIndex]);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < galleryImages.length - 1;

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div
        className="relative aspect-[3/4] sm:aspect-square overflow-hidden bg-muted group touch-pan-y"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img
          src={currentSrc}
          alt={`${productName} - Image ${activeIndex + 1}`}
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover transition-opacity duration-300"
          onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }}
        />

        {badge && (
          <Badge className="absolute top-4 left-4 bg-foreground text-background text-[10px] tracking-wider uppercase rounded-none px-3 py-1 font-sans">
            {badge}
          </Badge>
        )}

        {/* Navigation arrows */}
        {galleryImages.length > 1 && (
          <>
            {hasPrev && (
              <button
                onClick={() => setActiveIndex(activeIndex - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background transition-colors opacity-0 group-hover:opacity-100 duration-300"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {hasNext && (
              <button
                onClick={() => setActiveIndex(activeIndex + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-background/80 hover:bg-background transition-colors opacity-0 group-hover:opacity-100 duration-300"
                aria-label="Next image"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {/* Dots indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {galleryImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i === activeIndex ? "bg-background w-5" : "bg-background/50"
                  }`}
                  aria-label={`View image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {galleryImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {galleryImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 overflow-hidden bg-muted transition-all duration-200 ${
                i === activeIndex
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={getProductImageUrl(img)}
                alt={`${productName} thumbnail ${i + 1}`}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
