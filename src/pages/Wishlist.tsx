import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useWishlist } from "@/hooks/useWishlist";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { Link } from "react-router-dom";
import { getProductImageUrl } from "@/lib/product-image";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  badge: string | null;
  description: string | null;
}

const Wishlist = () => {
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      if (wishlistIds.size === 0) {
        setProducts([]);
        setIsLoading(false);
        return;
      }
      const { data } = await supabase
        .from("products")
        .select("id, name, price, image_url, badge, description")
        .in("id", Array.from(wishlistIds));
      setProducts(data || []);
      setIsLoading(false);
    };
    fetchProducts();
  }, [wishlistIds]);

  return (
    <div className="min-h-screen pb-14 md:pb-0">
      <Navigation />
      <main className="py-24 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="editorial-label mb-4">Saved</p>
            <h1 className="text-headline font-serif font-light">Your Wishlist</h1>
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : products.length === 0 ? (
            <div className="text-center space-y-6">
              <Heart className="w-24 h-24 mx-auto text-muted-foreground" />
              <p className="text-lg text-muted-foreground font-light">
                Your wishlist is empty
              </p>
              <Link to="/#store">
                <Button className="rounded-none h-12 bg-foreground text-background hover:bg-foreground/90 text-xs tracking-widest uppercase font-sans">
                  Browse Products
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {products.map((product) => (
                <div key={product.id} className="group">
                  <div className="relative overflow-hidden aspect-[3/4] mb-5 bg-muted">
                    <img
                      src={getProductImageUrl(product.image_url)}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
                    />
                    {product.badge && (
                      <Badge className="absolute top-4 left-4 bg-foreground text-background text-[10px] tracking-wider uppercase rounded-none px-3 py-1 font-sans">
                        {product.badge}
                      </Badge>
                    )}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-4 right-4 p-2 bg-background/80 hover:bg-background transition-colors"
                      aria-label="Remove from wishlist"
                    >
                      <Heart className="w-4 h-4 fill-destructive text-destructive" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-normal">{product.name}</h3>
                    <p className="text-base font-sans font-medium tracking-wide">
                      £{product.price.toLocaleString()}
                    </p>
                    <Button
                      size="sm"
                      className="rounded-none h-10 bg-foreground text-background hover:bg-foreground/90 text-[10px] tracking-widest uppercase font-sans mt-2"
                      onClick={() => addToCart(product.id)}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default Wishlist;
