import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Clock, Search } from "lucide-react";

const blogPosts = [
  {
    id: 1,
    title: "The Art of Sustainable Ceramic Design",
    excerpt: "Explore how traditional ceramic techniques meet modern sustainability practices in our studio.",
    image: "/images/blog-5.jpg",
    date: "2025-01-10",
    readTime: "5 min read",
    category: "Sustainability",
  },
  {
    id: 2,
    title: "How to Care for Handcrafted Textiles",
    excerpt: "Essential tips for maintaining the beauty and longevity of your artisan textile pieces.",
    image: "/images/blog-2.jpg",
    date: "2025-01-05",
    readTime: "4 min read",
    category: "Care Guide",
  },
  {
    id: 3,
    title: "Behind the Scenes: Our Creative Process",
    excerpt: "Take a journey through our studio and discover how each piece comes to life.",
    image: "/images/blog-3.jpg",
    date: "2024-12-28",
    readTime: "6 min read",
    category: "Studio Life",
  },
  {
    id: 4,
    title: "Gift Guide: Perfect Handmade Presents",
    excerpt: "Thoughtfully curated gift ideas for every occasion and loved one.",
    image: "/images/blog-4.jpg",
    date: "2024-12-15",
    readTime: "7 min read",
    category: "Gift Guide",
  },
  {
    id: 5,
    title: "Why Handmade Crafts Matter in 2025",
    excerpt: "The importance of supporting local artisans and choosing handmade over mass-produced.",
    image: "/images/blog-1.jpg",
    date: "2024-12-01",
    readTime: "5 min read",
    category: "Philosophy",
  },
];

const categories = ["All", ...new Set(blogPosts.map((p) => p.category))];

const BlogPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const featured = blogPosts[0];

  const filtered = useMemo(() => {
    return blogPosts.filter((post) => {
      const matchesSearch =
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || post.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section with Featured Post */}
      <section className="relative pt-16">
        <div
          className="relative h-[70vh] min-h-[500px] cursor-pointer group"
          onClick={() => navigate(`/blog/${featured.id}`)}
        >
          <img
            src={featured.image}
            alt={featured.title}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder.svg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 lg:p-16">
            <div className="container mx-auto max-w-5xl">
              <span className="inline-block bg-primary text-primary-foreground text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
                Featured — {featured.category}
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold mb-4 max-w-3xl leading-tight">
                {featured.title}
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mb-6">
                {featured.excerpt}
              </p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {new Date(featured.date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {featured.readTime}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="sticky top-16 z-40 bg-background/90 backdrop-blur-md border-b border-border py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={activeCategory === cat ? "default" : "outline"}
                onClick={() => setActiveCategory(cat)}
                className="text-xs"
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-5xl">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-muted-foreground">No articles found.</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((post) => (
                <Card
                  key={post.id}
                  className="overflow-hidden group hover:shadow-elegant transition-smooth cursor-pointer"
                  onClick={() => navigate(`/blog/${post.id}`)}
                >
                  <div className="relative overflow-hidden aspect-video">
                    <img
                      src={post.image}
                      alt={`${post.title} - Blog post thumbnail`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.svg";
                      }}
                    />
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readTime}
                      </span>
                    </div>
                    <p className="text-xs text-primary uppercase tracking-wider mb-2">
                      {post.category}
                    </p>
                    <h3 className="text-xl font-serif font-semibold mb-3 group-hover:text-primary transition-smooth">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <Button variant="ghost" size="sm" className="p-0 h-auto hover:text-primary">
                      Read More →
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BlogPage;
