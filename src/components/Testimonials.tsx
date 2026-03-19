import { ScrollReveal } from "./ScrollReveal";
import { Star } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Charlotte Pemberton",
    role: "Interior Stylist, Notting Hill",
    content: "Aldgate & Co. have an extraordinary eye. Every piece I've sourced from them has become a talking point in my clients' homes.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
  },
  {
    id: 2,
    name: "James Whitfield",
    role: "Architect, Clerkenwell",
    content: "The quality is genuinely outstanding — you can feel the craft in every piece. My flat in Barbican is basically an Aldgate & Co. showroom now.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
  },
  {
    id: 3,
    name: "Priya Sharma",
    role: "Design Editor, Hackney",
    content: "These aren't mass-produced — they're genuine pieces with soul. Supporting independent British makers through a shop this beautifully curated is a joy.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
  },
];

export const Testimonials = () => {
  return (
    <section className="py-28 sm:py-40 bg-foreground text-background overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-20">
          <p className="text-xs tracking-[0.2em] uppercase text-background/50 mb-4 font-sans">
            Testimonials
          </p>
          <h2 className="text-headline font-serif font-medium text-balance">
            What our <span className="italic">clients</span> say
          </h2>
          <div className="flex items-center justify-center gap-1 mt-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />
            ))}
            <span className="text-sm ml-2 text-background/60 font-sans">4.9 / 5</span>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-px bg-background/10 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <ScrollReveal key={testimonial.id} delay={index * 0.15}>
              <div className="bg-foreground p-8 sm:p-10 h-full flex flex-col justify-between">
                <p className="text-base text-background/75 leading-relaxed mb-8 font-light italic font-serif">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    loading="lazy"
                    className="w-10 h-10 rounded-full object-cover grayscale"
                  />
                  <div>
                    <p className="text-sm font-medium text-background/90">{testimonial.name}</p>
                    <p className="text-xs text-background/50 font-sans">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Stats bar */}
        <ScrollReveal className="mt-20" delay={0.3}>
          <div className="flex flex-wrap justify-center gap-12 sm:gap-20">
            {[
              { value: "3K+", label: "UK Customers" },
              { value: "500+", label: "Pieces Curated" },
              { value: "50+", label: "British Makers" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl sm:text-5xl font-serif font-medium text-background">{stat.value}</p>
                <p className="text-xs tracking-[0.15em] uppercase text-background/40 mt-2 font-sans">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};