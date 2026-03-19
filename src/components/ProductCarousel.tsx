import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import { ScrollReveal } from "./ScrollReveal";
import { ShoppingBag } from "lucide-react";
import { getProductImageUrl } from "@/lib/product-image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  badge: string | null;
  description: string;
}

export const ProductCarousel = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase.from("products").select("*").limit(12);
        if (error) throw error;
        setProducts(data || []);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (isLoading) return null;

  return (
    <section className="py-20 sm:py-28 bg-muted/30 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex items-end justify-between mb-12">
          <div>
            <p className="editorial-label mb-3">Trending</p>
            <h2 className="text-headline font-serif font-medium">
              Featured <span className="italic">Picks</span>
            </h2>
          </div>
        </ScrollReveal>

        <Carousel
          opts={{ align: "start", loop: true }}
          plugins={[Autoplay({ delay: 4000, stopOnInteraction: true })]}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {products.map((product) => (
              <CarouselItem key={product.id} className="pl-4 basis-[80%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <div className="group">
                  <Link to={`/product/${product.id}`} className="block">
                    <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-muted">
                      <img
                        src={getProductImageUrl(product.image_url)}
                        alt={`${product.name} — Handcrafted artisan product`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
                      />
                      {product.badge && (
                        <Badge className="absolute top-3 left-3 bg-foreground text-background text-[10px] tracking-wider uppercase rounded-none px-3 py-1 font-sans">
                          {product.badge}
                        </Badge>
                      )}
                    </div>
                  </Link>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-serif text-base font-normal truncate">{product.name}</h3>
                      <p className="text-sm font-sans font-medium tracking-wide">
                        £{product.price.toLocaleString()}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="shrink-0 h-9 w-9 rounded-none hover:bg-foreground hover:text-background"
                      onClick={() => addToCart(product.id)}
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex justify-end gap-2 mt-8">
            <CarouselPrevious className="static translate-y-0 rounded-none border-foreground/20 h-10 w-10" />
            <CarouselNext className="static translate-y-0 rounded-none border-foreground/20 h-10 w-10" />
          </div>
        </Carousel>
      </div>
    </section>
  );
};
