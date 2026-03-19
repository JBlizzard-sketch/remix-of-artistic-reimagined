import { useState } from "react";
import { X } from "lucide-react";

export const AnnouncementBar = () => {
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("announcement-dismissed") === "true";
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("announcement-dismissed", "true");
  };

  return (
    <div className="bg-foreground text-background text-center py-2.5 px-4 relative z-[60]">
      <p className="text-[11px] sm:text-xs tracking-[0.15em] uppercase font-sans font-medium">
        Free UK delivery on orders over £75 · Crafted in Britain
      </p>
      <button
        onClick={handleDismiss}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-background/60 hover:text-background transition-colors"
        aria-label="Dismiss announcement"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};