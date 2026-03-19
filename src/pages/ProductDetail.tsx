import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Share2, ShoppingBag, Minus, Plus } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductGallery } from "@/components/ProductGallery";
import { getProductImageUrl } from "@/lib/product-image";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  description: string;
  category: string;
  badge: string | null;
  materials: string | null;
  dimensions: string | null;
  care_instructions: string | null;
}

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [galleryImages, setGalleryImages] = useState<{ id: string; image_url: string; display_order: number }[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
    window.scrollTo(0, 0);
    
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setProduct(data);

        // Fetch gallery images
        const { data: images } = await supabase
          .from('product_images')
          .select('id, image_url, display_order')
          .eq('product_id', id!)
          .order('display_order');
        setGalleryImages(images || []);

        if (data?.category) {
          const { data: related } = await supabase
            .from('products')
            .select('*')
            .eq('category', data.category)
            .neq('id', id!)
            .limit(4);
          setRelatedProducts(related || []);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col pb-14 md:pb-0">
        <Navigation />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-muted-foreground">Loading product...</p>
        </div>
        <Footer />
        <MobileBottomNav />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col pb-14 md:pb-0">
        <Navigation />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-serif font-light">Product Not Found</h1>
            <Button onClick={() => navigate("/")} className="rounded-none bg-foreground text-background hover:bg-foreground/90 text-xs tracking-widest uppercase font-sans">
              Return Home
            </Button>
          </div>
        </div>
        <Footer />
        <MobileBottomNav />
      </div>
    );
  }

  const handleAddToCart = async () => {
    for (let i = 0; i < quantity; i++) {
      await addToCart(product.id);
    }
  };

  const isWishlisted = wishlistIds.has(product.id);

  return (
    <div className="min-h-screen pb-14 md:pb-0">
      <Navigation />

      <main className="pt-20 sm:pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs tracking-wider uppercase font-sans text-muted-foreground mb-6 sm:mb-8">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <span>/</span>
            <Link to="/#store" className="hover:text-foreground transition-colors">Store</Link>
            <span>/</span>
            <span className="text-foreground">{product.name}</span>
          </nav>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 mb-16 sm:mb-24">
            {/* Product Gallery */}
            <div className="relative">
              <ProductGallery
                images={galleryImages}
                fallbackImage={product.image_url}
                badge={product.badge}
                productName={product.name}
              />
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 p-2.5 bg-background/80 hover:bg-background transition-colors z-20"
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-destructive text-destructive" : "text-foreground"}`} />
              </button>
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center space-y-6">
              <div>
                {product.category && (
                  <p className="editorial-label mb-3">{product.category}</p>
                )}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light mb-4">
                  {product.name}
                </h1>
                <p className="text-2xl sm:text-3xl font-sans font-medium tracking-wide mb-5">
                  £{product.price.toLocaleString()}
                </p>
                <p className="text-muted-foreground font-light leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs tracking-widest uppercase font-sans text-muted-foreground">Qty</span>
                  <div className="flex items-center border border-foreground/15">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2.5 hover:bg-muted transition-colors"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center text-sm font-sans">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2.5 hover:bg-muted transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    size="lg"
                    className="flex-1 rounded-none h-12 sm:h-14 bg-foreground text-background hover:bg-foreground/90 text-xs tracking-widest uppercase font-sans"
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Add to Cart
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-none h-12 sm:h-14 w-12 sm:w-14 p-0 border-foreground/15"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success("Link copied!");
                    }}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Product Details Accordion */}
              {(product.materials || product.dimensions || product.care_instructions) && (
                <div className="space-y-0 border-t border-foreground/10 pt-6">
                  {product.materials && (
                    <div className="py-3 border-b border-foreground/5">
                      <p className="text-xs tracking-widest uppercase font-sans text-muted-foreground mb-1">Materials</p>
                      <p className="text-sm font-light">{product.materials}</p>
                    </div>
                  )}
                  {product.dimensions && (
                    <div className="py-3 border-b border-foreground/5">
                      <p className="text-xs tracking-widest uppercase font-sans text-muted-foreground mb-1">Dimensions</p>
                      <p className="text-sm font-light">{product.dimensions}</p>
                    </div>
                  )}
                  {product.care_instructions && (
                    <div className="py-3 border-b border-foreground/5">
                      <p className="text-xs tracking-widest uppercase font-sans text-muted-foreground mb-1">Care</p>
                      <p className="text-sm font-light">{product.care_instructions}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="max-w-4xl mx-auto">
            <ProductReviews productId={product.id} />
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-20 sm:mt-28">
              <div className="text-center mb-10">
                <p className="editorial-label mb-3">More from {product.category}</p>
                <h2 className="text-2xl sm:text-3xl font-serif font-light">You May Also Like</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
                {relatedProducts.map((rp) => (
                  <Link
                    key={rp.id}
                    to={`/product/${rp.id}`}
                    className="group"
                  >
                    <div className="relative overflow-hidden aspect-[3/4] mb-3 bg-muted">
                      <img
                        src={getProductImageUrl(rp.image_url)}
                        alt={`${rp.name} - Related product`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }}
                      />
                    </div>
                    <h3 className="font-serif text-sm sm:text-base font-normal">{rp.name}</h3>
                    <p className="text-sm font-sans font-medium tracking-wide">
                      £{rp.price.toLocaleString()}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default ProductDetail;
