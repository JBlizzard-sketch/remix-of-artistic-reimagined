import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import { ScrollReveal, StaggerContainer, StaggerItem } from "./ScrollReveal";
import { ShoppingBag, Eye, ArrowUpDown, Heart, Search, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductQuickView } from "./ProductQuickView";
import { getProductImageUrl } from "@/lib/product-image";
import { useWishlist } from "@/hooks/useWishlist";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { PromoBanner } from "./PromoBanner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SlidersHorizontal, ChevronDown } from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  badge: string | null;
  description: string;
  category: string | null;
  created_at: string | null;
  materials: string | null;
  dimensions: string | null;
  care_instructions: string | null;
}

type SortOption = "newest" | "price-asc" | "price-desc" | "name";

interface FilterControlsProps {
  categories: string[];
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  maxPrice: number;
  priceRange: [number, number];
  setPriceRange: (r: [number, number]) => void;
  hasActiveFilters: boolean;
  filtered: Product[];
  clearAllFilters: () => void;
}

const FilterControls = ({
  categories, activeCategory, setActiveCategory,
  sortBy, setSortBy, maxPrice, priceRange, setPriceRange,
  hasActiveFilters, filtered, clearAllFilters,
}: FilterControlsProps) => (
  <div className="space-y-4">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={activeCategory === cat ? "default" : "outline"}
            className={`rounded-none text-[10px] tracking-widest uppercase font-sans h-9 px-4 ${
              activeCategory === cat
                ? "bg-foreground text-background hover:bg-foreground/90"
                : "border-foreground/15 hover:bg-foreground hover:text-background"
            }`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>
      <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
        <SelectTrigger className="w-[180px] rounded-none border-foreground/15 h-9 text-xs tracking-wider uppercase font-sans focus:ring-0">
          <ArrowUpDown className="w-3 h-3 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-none">
          <SelectItem value="newest" className="text-xs">Newest</SelectItem>
          <SelectItem value="price-asc" className="text-xs">Price: Low → High</SelectItem>
          <SelectItem value="price-desc" className="text-xs">Price: High → Low</SelectItem>
          <SelectItem value="name" className="text-xs">Name A–Z</SelectItem>
        </SelectContent>
      </Select>
    </div>
    {maxPrice > 0 && (
      <div className="flex items-center gap-4 max-w-md">
        <span className="text-[10px] tracking-widest uppercase font-sans text-muted-foreground whitespace-nowrap">Price</span>
        <Slider min={0} max={maxPrice} step={5} value={priceRange} onValueChange={(v) => setPriceRange(v as [number, number])} className="flex-1" />
        <span className="text-xs font-sans text-muted-foreground whitespace-nowrap min-w-[120px] text-right">
          £{priceRange[0].toLocaleString()} – £{priceRange[1].toLocaleString()}
        </span>
      </div>
    )}
    {hasActiveFilters && (
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
        <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-[10px] tracking-widest uppercase font-sans h-7 text-muted-foreground hover:text-foreground">
          <X className="w-3 h-3 mr-1" /> Clear all
        </Button>
      </div>
    )}
  </div>
);

export const Store = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [maxPrice, setMaxPrice] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const { addToCart } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase.from("products").select("*");
        if (error) throw error;
        const items = data || [];
        setProducts(items);
        const highest = Math.max(...items.map((p) => p.price), 0);
        setMaxPrice(highest);
        setPriceRange([0, highest]);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const cats = products.map((p) => p.category).filter(Boolean) as string[];
    return ["All", ...Array.from(new Set(cats))];
  }, [products]);

  const hasActiveFilters = !!(searchQuery || activeCategory !== "All" || (maxPrice > 0 && (priceRange[0] > 0 || priceRange[1] < maxPrice)));

  const clearAllFilters = () => {
    setSearchQuery("");
    setActiveCategory("All");
    setPriceRange([0, maxPrice]);
    setSortBy("newest");
  };

  const filtered = useMemo(() => {
    let result = activeCategory === "All"
      ? [...products]
      : products.filter((p) => p.category === activeCategory);

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.materials && p.materials.toLowerCase().includes(q))
      );
    }

    // Price range filter
    if (maxPrice > 0) {
      result = result.filter(
        (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
      );
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        result.sort((a, b) => new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime());
    }
    return result;
  }, [products, activeCategory, sortBy, searchQuery, priceRange, maxPrice]);

  return (
    <section id="store" className="py-28 sm:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-16">
          <p className="editorial-label mb-4">Collection</p>
          <h2 className="text-headline font-serif font-medium mb-6 text-balance">
            The <span className="italic">Store</span>
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto font-light leading-relaxed">
            Bring British craftsmanship into your home. Each piece is thoughtfully sourced from independent UK makers.
          </p>
        </ScrollReveal>

        {/* Promo Banner */}
        <PromoBanner />

        {/* Search, Filters & Sort */}
        {!isLoading && (
          <ScrollReveal className="mb-12" delay={0.1}>
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Search bar - always visible */}
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, materials..."
                  className="pl-10 pr-10 rounded-none border-foreground/15 h-10 text-sm font-sans focus-visible:ring-foreground/20"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Collapsible filters on mobile, always visible on desktop */}
              <div className="hidden sm:block">
                <FilterControls
                  categories={categories}
                  activeCategory={activeCategory}
                  setActiveCategory={setActiveCategory}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  maxPrice={maxPrice}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  hasActiveFilters={hasActiveFilters}
                  filtered={filtered}
                  clearAllFilters={clearAllFilters}
                />
              </div>

              <div className="sm:hidden">
                <Collapsible>
                  <CollapsibleTrigger className="flex items-center justify-between w-full py-2.5 px-4 border border-foreground/15 text-xs tracking-widest uppercase font-sans">
                    <span className="flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Filters & Sort
                      {hasActiveFilters && (
                        <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 text-[10px] flex items-center justify-center">
                          !
                        </span>
                      )}
                    </span>
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-4">
                    <FilterControls
                      categories={categories}
                      activeCategory={activeCategory}
                      setActiveCategory={setActiveCategory}
                      sortBy={sortBy}
                      setSortBy={setSortBy}
                      maxPrice={maxPrice}
                      priceRange={priceRange}
                      setPriceRange={setPriceRange}
                      hasActiveFilters={hasActiveFilters}
                      filtered={filtered}
                      clearAllFilters={clearAllFilters}
                    />
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </div>
          </ScrollReveal>
        )}

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[3/4] w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 max-w-6xl mx-auto">
            <p className="text-lg text-muted-foreground font-light">No products match your filters.</p>
            <Button
              variant="outline"
              className="mt-4 rounded-none border-foreground/15 text-xs tracking-widest uppercase font-sans"
              onClick={clearAllFilters}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto" staggerDelay={0.08}>
            {filtered.map((product) => (
              <StaggerItem key={product.id}>
                <div className="group">
                  <Link to={`/product/${product.id}`} className="block">
                    <div className="relative overflow-hidden aspect-[3/4] mb-5 bg-muted">
                      <img
                        src={getProductImageUrl(product.image_url)}
                        alt={`${product.name} — Handcrafted artisan product`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
                      />
                      {product.badge && (
                        <Badge className="absolute top-4 left-4 bg-foreground text-background text-[10px] tracking-wider uppercase rounded-none px-3 py-1 font-sans">
                          {product.badge}
                        </Badge>
                      )}

                      <button
                        onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                        className="absolute top-4 right-4 p-2 bg-background/80 hover:bg-background transition-colors z-10 opacity-0 group-hover:opacity-100 duration-300"
                        aria-label={wishlistIds.has(product.id) ? "Remove from wishlist" : "Add to wishlist"}
                      >
                        <Heart className={`w-4 h-4 ${wishlistIds.has(product.id) ? "fill-destructive text-destructive" : "text-foreground"}`} />
                      </button>

                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-all duration-500" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 bg-background text-foreground hover:bg-background/90 rounded-none h-11 text-xs tracking-wider uppercase font-sans"
                            onClick={(e) => { e.preventDefault(); addToCart(product.id); }}
                          >
                            <ShoppingBag className="w-3.5 h-3.5 mr-2" />
                            Add to Cart
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-background/80 border-0 rounded-none h-11 w-11 p-0"
                            onClick={(e) => { e.preventDefault(); setQuickViewProduct(product); }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <Link to={`/product/${product.id}`} className="block space-y-1.5">
                    <h3 className="font-serif text-lg font-normal">{product.name}</h3>
                    <p className="text-sm text-muted-foreground font-light line-clamp-1">{product.description}</p>
                    <p className="text-base font-sans font-medium tracking-wide">
                      £{product.price.toLocaleString()}
                    </p>
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>

      <ProductQuickView
        product={quickViewProduct}
        open={!!quickViewProduct}
        onOpenChange={(open) => { if (!open) setQuickViewProduct(null); }}
      />
    </section>
  );
};
