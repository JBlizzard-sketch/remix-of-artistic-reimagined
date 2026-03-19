import { ScrollReveal, StaggerContainer, StaggerItem } from "./ScrollReveal";
import { motion } from "framer-motion";

const works = [
  {
    id: 1,
    title: "Stoneware Collection",
    category: "Ceramics",
    image: "/images/product-1.jpg",
  },
  {
    id: 2,
    title: "Heritage Linen",
    category: "Textiles",
    image: "/images/product-2.jpg",
  },
  {
    id: 3,
    title: "Borough Market Edit",
    category: "Curated",
    image: "/images/product-3.jpg",
  },
  {
    id: 4,
    title: "Camden Studio Pieces",
    category: "Homeware",
    image: "/images/product-4.jpg",
  },
];

export const FeaturedWork = () => {
  return (
    <section id="work" className="py-28 sm:py-40 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-20">
          <p className="editorial-label mb-4">Portfolio</p>
          <h2 className="text-headline font-serif font-medium text-balance">
            Selected <span className="italic">Works</span>
          </h2>
        </ScrollReveal>

        <StaggerContainer className="grid md:grid-cols-2 gap-4 sm:gap-6" staggerDelay={0.12}>
          {works.map((work) => (
            <StaggerItem key={work.id}>
              <motion.div
                className="group relative overflow-hidden cursor-pointer aspect-[4/3]"
                whileHover={{ scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <img
                  src={work.image}
                  alt={work.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                />
                <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/50 transition-all duration-500" />
                <div className="absolute inset-0 flex flex-col justify-end p-8 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  <p className="text-xs tracking-[0.2em] uppercase text-primary-foreground/70 mb-2 font-sans">
                    {work.category}
                  </p>
                  <h3 className="text-2xl font-serif font-medium text-primary-foreground">
                    {work.title}
                  </h3>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};