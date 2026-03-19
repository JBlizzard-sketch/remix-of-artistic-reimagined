import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useWishlist = () => {
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();

  const fetchWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setIsAuthenticated(false);
      // Guest wishlist from localStorage
      const local = localStorage.getItem("guestWishlist");
      setWishlistIds(new Set(local ? JSON.parse(local) : []));
      return;
    }
    setIsAuthenticated(true);
    const { data } = await supabase
      .from("wishlist_items")
      .select("product_id")
      .eq("user_id", session.user.id);
    setWishlistIds(new Set((data || []).map((d: any) => d.product_id)));
  };

  useEffect(() => {
    fetchWishlist();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchWishlist();
    });
    return () => subscription.unsubscribe();
  }, []);

  const toggleWishlist = async (productId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    const isInWishlist = wishlistIds.has(productId);

    if (!session) {
      const local = localStorage.getItem("guestWishlist");
      const items: string[] = local ? JSON.parse(local) : [];
      const updated = isInWishlist
        ? items.filter((id) => id !== productId)
        : [...items, productId];
      localStorage.setItem("guestWishlist", JSON.stringify(updated));
      setWishlistIds(new Set(updated));
      toast({ title: isInWishlist ? "Removed from wishlist" : "Added to wishlist" });
      return;
    }

    try {
      if (isInWishlist) {
        await supabase
          .from("wishlist_items")
          .delete()
          .eq("user_id", session.user.id)
          .eq("product_id", productId);
      } else {
        await supabase
          .from("wishlist_items")
          .insert({ user_id: session.user.id, product_id: productId });
      }
      await fetchWishlist();
      toast({ title: isInWishlist ? "Removed from wishlist" : "Added to wishlist" });
    } catch {
      toast({ title: "Error", description: "Failed to update wishlist", variant: "destructive" });
    }
  };

  return { wishlistIds, toggleWishlist, isAuthenticated, fetchWishlist };
};
