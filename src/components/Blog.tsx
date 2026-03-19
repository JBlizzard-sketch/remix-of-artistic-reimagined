import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ScrollReveal, StaggerContainer, StaggerItem } from "./ScrollReveal";

const blogPosts = [
  {
    id: 1,
    title: "A Guide to Sustainable Homeware in London",
    excerpt: "Where to find ethically made, beautifully designed pieces across the capital — from Brick Lane to Portobello Road.",
    image: "/images/blog-5.jpg",
    date: "2025-01-10",
    readTime: "5 min read",
    category: "City Guide",
  },
  {
    id: 2,
    title: "Caring for British-Made Ceramics",
    excerpt: "Everything you need to know about keeping your stoneware and porcelain in perfect condition for years to come.",
    image: "/images/blog-2.jpg",
    date: "2025-01-05",
    readTime: "4 min read",
    category: "Care Guide",
  },
  {
    id: 3,
    title: "Inside Our Shoreditch Studio",
    excerpt: "Take a peek behind the scenes at how we source, style, and photograph every piece in our collection.",
    image: "/images/blog-3.jpg",
    date: "2024-12-28",
    readTime: "6 min read",
    category: "Studio Life",
  },
];

export const Blog = () => {
  const navigate = useNavigate();

  return (
    <section id="blog" className="py-28 sm:py-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-20">
          <p className="editorial-label mb-4">Journal</p>
          <h2 className="text-headline font-serif font-medium text-balance">
            Stories & <span className="italic">Insights</span>
          </h2>
        </ScrollReveal>

        <StaggerContainer className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto" staggerDelay={0.12}>
          {blogPosts.map((post) => (
            <StaggerItem key={post.id}>
              <div
                className="group cursor-pointer"
                onClick={() => navigate(`/blog/${post.id}`)}
              >
                <div className="overflow-hidden aspect-[4/3] mb-5 bg-muted">
                  <img
                    src={post.image}
                    alt={`${post.title} — Blog post thumbnail`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.date).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <p className="editorial-label text-secondary">{post.category}</p>
                  <h3 className="text-xl font-serif font-medium group-hover:text-secondary transition-fast leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted-foreground font-light line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <ScrollReveal className="text-center mt-16" delay={0.3}>
          <Button
            variant="outline"
            className="rounded-none border-foreground/20 h-12 px-8 text-xs tracking-widest uppercase font-sans hover:bg-foreground hover:text-background"
            onClick={() => navigate("/blog")}
          >
            View All Articles
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </ScrollReveal>
      </div>
    </section>
  );
};