import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top */}
        <div className="py-16 sm:py-20 grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <h3 className="text-3xl font-serif font-medium mb-4">Aldgate & Co.</h3>
            <p className="text-sm text-background/50 leading-relaxed max-w-sm font-light">
              Curating the finest British-made homeware and lifestyle pieces from our studio 
              in East London. Every piece tells a story.
            </p>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-background/40 mb-6 font-sans">Navigate</h4>
            <ul className="space-y-3 text-sm">
              {["Home", "About", "Work", "Store", "Contact"].map((link) => (
                <li key={link}>
                  <a href={`#${link.toLowerCase()}`} className="text-background/60 hover:text-background transition-fast">
                    {link}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/blog" className="text-background/60 hover:text-background transition-fast">
                  Journal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-background/40 mb-6 font-sans">Legal</h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
                { label: "Shipping & Returns", href: "/shipping" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-background/60 hover:text-background transition-fast">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="py-6 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-background/40 font-sans">
            © {new Date().getFullYear()} Aldgate & Co. All rights reserved.
          </p>
          <p className="text-xs text-background/30 font-sans">
            Made in London with care
          </p>
        </div>
      </div>
    </footer>
  );
};