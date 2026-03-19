import { Link, useLocation } from "react-router-dom";
import { Home, ShoppingBag, Heart, ShoppingCart, User } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const MobileBottomNav = () => {
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlistIds } = useWishlist();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const items = [
    { icon: Home, label: "Home", href: "/", badge: 0 },
    { icon: ShoppingBag, label: "Store", href: "/#store", badge: 0 },
    { icon: Heart, label: "Wishlist", href: "/wishlist", badge: wishlistIds.size },
    { icon: ShoppingCart, label: "Cart", href: "/cart", badge: cartCount },
    { icon: User, label: user ? "Account" : "Sign In", href: user ? "/orders" : "/auth", badge: 0 },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-14">
        {items.map((item) => {
          const active = isActive(item.href) || (item.href === "/#store" && location.pathname === "/" && location.hash === "#store");
          return item.href.startsWith("/#") ? (
            <a
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-sans">{item.label}</span>
            </a>
          ) : (
            <Link
              key={item.label}
              to={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <div className="relative">
                <item.icon className="h-5 w-5" />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-destructive text-destructive-foreground rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-sans">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-sans">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
