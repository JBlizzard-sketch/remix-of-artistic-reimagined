import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { motion } from "framer-motion";
import { getProductImageUrl } from "@/lib/product-image";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  badge: string | null;
  description: string;
  category?: string | null;
  materials?: string | null;
  dimensions?: string | null;
  care_instructions?: string | null;
}

interface ProductQuickViewProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ProductQuickView = ({ product, open, onOpenChange }: ProductQuickViewProps) => {
  const { addToCart } = useCart();

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 gap-0 border-none rounded-none overflow-hidden">
        <div className="grid md:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square md:aspect-auto bg-muted">
            <img
              src={getProductImageUrl(product.image_url)}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
            />
            {product.badge && (
              <Badge className="absolute top-4 left-4 bg-foreground text-background text-[10px] tracking-wider uppercase rounded-none px-3 py-1 font-sans">
                {product.badge}
              </Badge>
            )}
          </div>

          {/* Details */}
          <div className="p-8 sm:p-10 flex flex-col justify-between">
            <div className="space-y-6">
              {product.category && (
                <p className="editorial-label text-secondary">{product.category}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-serif font-light leading-tight">
                {product.name}
              </h2>
              <p className="text-2xl font-sans font-medium tracking-wide">
                £{product.price.toLocaleString()}
              </p>
              <div className="editorial-divider !mx-0" />
              <p className="text-sm text-muted-foreground font-light leading-relaxed">
                {product.description}
              </p>

              {/* Details grid */}
              <div className="space-y-3 text-sm">
                {product.materials && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-sans text-xs tracking-wider uppercase">Materials</span>
                    <span className="font-light">{product.materials}</span>
                  </div>
                )}
                {product.dimensions && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-sans text-xs tracking-wider uppercase">Dimensions</span>
                    <span className="font-light">{product.dimensions}</span>
                  </div>
                )}
                {product.care_instructions && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-sans text-xs tracking-wider uppercase">Care</span>
                    <span className="font-light text-right max-w-[60%]">{product.care_instructions}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 mt-8">
              <Button
                className="w-full rounded-none h-12 bg-foreground text-background hover:bg-foreground/90 text-xs tracking-widest uppercase font-sans"
                onClick={() => { addToCart(product.id); onOpenChange(false); }}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-none h-12 border-foreground/20 text-xs tracking-widest uppercase font-sans hover:bg-foreground hover:text-background"
                asChild
              >
                <Link to={`/product/${product.id}`}>
                  View Full Details
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
