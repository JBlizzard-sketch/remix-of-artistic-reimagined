import { Button } from "@/components/ui/button";
import { Menu, X, ShoppingCart, Heart, User, LogOut, Shield, ClipboardList } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { useAdmin } from "@/hooks/useAdmin";
import { NotificationBell } from "./NotificationBell";

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { cartCount } = useCart();
  const { wishlistIds } = useWishlist();
  const { toast } = useToast();
  const { isAdmin } = useAdmin();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({ title: "Signed out" });
  };

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Work", href: "#work" },
    { label: "Store", href: "#store" },
    { label: "Journal", href: "/blog", isRoute: true },
    { label: "Contact", href: "#contact" },
  ];

  const iconClass = (s: boolean) =>
    `p-2 transition-colors duration-300 ${s ? "text-foreground" : "text-primary-foreground"}`;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-background/90 backdrop-blur-md border-b border-border shadow-soft"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          <a
            href="#home"
            className={`text-xl sm:text-2xl font-serif font-medium tracking-tight transition-colors duration-500 ${
              scrolled ? "text-foreground" : "text-primary-foreground"
            }`}
          >
            Aldgate & Co.
          </a>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`text-xs tracking-[0.15em] uppercase font-sans transition-colors duration-300 hover:opacity-70 ${
                    scrolled ? "text-foreground" : "text-primary-foreground/80"
                  }`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className={`text-xs tracking-[0.15em] uppercase font-sans transition-colors duration-300 hover:opacity-70 ${
                    scrolled ? "text-foreground" : "text-primary-foreground/80"
                  }`}
                >
                  {link.label}
                </a>
              )
            )}

            <div className="flex items-center gap-1 ml-2">
              <ThemeToggle scrolled={scrolled} />

              <Link to="/wishlist" className="relative">
                <div className={iconClass(scrolled)}>
                  <Heart className="h-4 w-4" />
                  {wishlistIds.size > 0 && (
                    <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-sans">
                      {wishlistIds.size}
                    </span>
                  )}
                </div>
              </Link>

              <Link to="/cart" className="relative">
                <div className={iconClass(scrolled)}>
                  <ShoppingCart className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-sans">
                      {cartCount}
                    </span>
                  )}
                </div>
              </Link>

              {user ? (
                <>
                  <NotificationBell scrolled={scrolled} />
                  {isAdmin && (
                    <Link to="/admin" className={iconClass(scrolled)} aria-label="Admin dashboard">
                      <Shield className="h-4 w-4" />
                    </Link>
                  )}
                  <Link to="/orders" className={iconClass(scrolled)} aria-label="My orders">
                    <ClipboardList className="h-4 w-4" />
                  </Link>
                  <button onClick={handleSignOut} className={iconClass(scrolled)} aria-label="Sign out">
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <Link to="/auth">
                  <div className={iconClass(scrolled)}>
                    <User className="h-4 w-4" />
                  </div>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-1">
            <ThemeToggle scrolled={scrolled} />
            <Link to="/wishlist" className="relative">
              <div className={`p-2 ${scrolled ? "text-foreground" : "text-primary-foreground"}`}>
                <Heart className="h-4 w-4" />
                {wishlistIds.size > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-sans">
                    {wishlistIds.size}
                  </span>
                )}
              </div>
            </Link>
            <Link to="/cart" className="relative">
              <div className={`p-2 ${scrolled ? "text-foreground" : "text-primary-foreground"}`}>
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-sans">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 ${scrolled ? "text-foreground" : "text-primary-foreground"}`}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-background border-b border-border overflow-hidden"
          >
            <div className="flex flex-col px-6 py-8 gap-6">
              {navLinks.map((link) =>
                link.isRoute ? (
                  <Link
                    key={link.label}
                    to={link.href}
                    className="text-xs tracking-[0.15em] uppercase font-sans"
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-xs tracking-[0.15em] uppercase font-sans"
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </a>
                )
              )}
              <div className="editorial-divider !mx-0" />
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="text-xs tracking-[0.15em] uppercase font-sans"
                      onClick={() => setIsOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/orders"
                    className="text-xs tracking-[0.15em] uppercase font-sans"
                    onClick={() => setIsOpen(false)}
                  >
                    My Orders
                  </Link>
                  <button
                    onClick={() => { handleSignOut(); setIsOpen(false); }}
                    className="text-xs tracking-[0.15em] uppercase font-sans text-left"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  className="text-xs tracking-[0.15em] uppercase font-sans"
                  onClick={() => setIsOpen(false)}
                >
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};