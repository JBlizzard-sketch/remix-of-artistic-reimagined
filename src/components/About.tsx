import { ScrollReveal, StaggerContainer, StaggerItem } from "./ScrollReveal";

const stats = [
  { value: "5+", label: "Years in London" },
  { value: "200+", label: "Pieces Curated" },
  { value: "3K+", label: "Happy Customers" },
];

export const About = () => {
  return (
    <section id="about" className="py-28 sm:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left — Image */}
          <ScrollReveal direction="left">
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden rounded-sm">
                <img
                  src="/images/product-3.jpg"
                  alt="Aldgate & Co. studio in East London"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                />
              </div>
              {/* Floating accent */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-secondary/10 rounded-sm -z-10" />
            </div>
          </ScrollReveal>

          {/* Right — Text */}
          <div className="space-y-10">
            <ScrollReveal>
              <p className="editorial-label mb-4">Our Story</p>
              <h2 className="text-headline font-serif font-medium mb-6 text-balance">
                Born on the cobbles
                <br />
                <span className="italic">of East London</span>
              </h2>
              <div className="editorial-divider !mx-0 mb-8" />
              <p className="text-lg text-muted-foreground leading-relaxed font-light">
                From a small studio in Shoreditch to homes across the UK, Aldgate & Co. brings 
                together the best of British craftsmanship and contemporary design. We partner 
                with independent makers who share our obsession with quality, sustainability, 
                and objects that tell a story.
              </p>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-3 gap-8 pt-4" staggerDelay={0.15}>
              {stats.map((stat) => (
                <StaggerItem key={stat.label}>
                  <div className="space-y-2">
                    <p className="text-4xl sm:text-5xl font-serif font-medium">{stat.value}</p>
                    <p className="text-xs tracking-[0.15em] uppercase text-muted-foreground font-sans">
                      {stat.label}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </div>
      </div>
    </section>
  );
};