import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ScrollReveal } from "./ScrollReveal";
import { ArrowRight } from "lucide-react";

export const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      toast({ title: "Welcome aboard ✦", description: "Check your inbox to confirm your subscription." });
      setEmail("");
      setIsLoading(false);
    }, 1000);
  };

  return (
    <section className="py-28 sm:py-40 relative overflow-hidden">
      <div className="absolute inset-0 bg-muted/40" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal className="max-w-2xl mx-auto text-center">
          <p className="editorial-label mb-4">Newsletter</p>
          <h2 className="text-headline font-serif font-medium mb-6 text-balance">
            Stay in the <span className="italic">loop</span>
          </h2>
          <p className="text-muted-foreground font-light leading-relaxed mb-10 max-w-md mx-auto">
            New arrivals, maker stories, and exclusive London pop-up invites — straight to your inbox.
          </p>

          <form onSubmit={handleSubmit} className="flex gap-0 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-none border-foreground/20 h-12 bg-transparent focus-visible:ring-0 focus-visible:border-foreground"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="rounded-none h-12 px-6 bg-foreground text-background hover:bg-foreground/90"
            >
              {isLoading ? "..." : <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground mt-4 font-sans">
            No spam, ever. Unsubscribe anytime.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
};