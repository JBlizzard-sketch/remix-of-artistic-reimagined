import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Instagram, ArrowRight } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

export const Contact = () => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <section id="contact" className="py-28 sm:py-40 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-20">
          <p className="editorial-label mb-4">Contact</p>
          <h2 className="text-headline font-serif font-medium text-balance">
            Get in <span className="italic">touch</span>
          </h2>
        </ScrollReveal>

        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-12 lg:gap-16">
          {/* Form */}
          <ScrollReveal className="lg:col-span-3" direction="left">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="name" className="editorial-label">Name</label>
                  <Input id="name" placeholder="Your name" className="rounded-none border-foreground/15 h-12 bg-transparent focus-visible:ring-0 focus-visible:border-foreground" required />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="editorial-label">Email</label>
                  <Input id="email" type="email" placeholder="you@email.co.uk" className="rounded-none border-foreground/15 h-12 bg-transparent focus-visible:ring-0 focus-visible:border-foreground" required />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="subject" className="editorial-label">Subject</label>
                <Input id="subject" placeholder="How can we help?" className="rounded-none border-foreground/15 h-12 bg-transparent focus-visible:ring-0 focus-visible:border-foreground" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="message" className="editorial-label">Message</label>
                <Textarea id="message" placeholder="Tell us more..." rows={6} className="rounded-none border-foreground/15 bg-transparent resize-none focus-visible:ring-0 focus-visible:border-foreground" required />
              </div>
              <Button type="submit" className="rounded-none h-12 px-8 bg-foreground text-background hover:bg-foreground/90 text-xs tracking-widest uppercase font-sans">
                Send Message
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </ScrollReveal>

          {/* Info */}
          <ScrollReveal className="lg:col-span-2 space-y-8" direction="right">
            <div className="space-y-6">
              <div>
                <p className="editorial-label mb-2">Email</p>
                <a href="mailto:hello@aldgateandco.com" className="text-lg font-serif hover:text-secondary transition-fast">
                  hello@aldgateandco.com
                </a>
              </div>

              <div className="editorial-divider !mx-0" />

              <div>
                <p className="editorial-label mb-2">Visit Us</p>
                <p className="text-sm text-muted-foreground font-light leading-relaxed">
                  23 Redchurch Street<br />
                  Shoreditch, London E2 7DJ<br />
                  Mon–Sat 10am–6pm
                </p>
              </div>

              <div className="editorial-divider !mx-0" />

              <div>
                <p className="editorial-label mb-4">Follow Us</p>
                <div className="flex gap-3">
                  <a href="#" className="p-3 border border-foreground/10 hover:bg-foreground hover:text-background transition-fast" aria-label="Instagram">
                    <Instagram size={18} />
                  </a>
                </div>
              </div>

              <div className="editorial-divider !mx-0" />

              <div className="bg-foreground text-background p-6">
                <p className="text-xs tracking-[0.15em] uppercase mb-2 text-background/60 font-sans">Delivery</p>
                <p className="text-sm text-background/80 font-light leading-relaxed">
                  Free UK delivery on orders over £75. Standard delivery 2–4 working days. Next-day London delivery available.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};