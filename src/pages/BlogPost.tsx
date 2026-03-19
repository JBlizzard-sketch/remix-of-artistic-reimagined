import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, Share2 } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { toast } from "sonner";
import blog1 from "@/assets/blog-1.jpg";
import blog2 from "@/assets/blog-2.jpg";
import blog3 from "@/assets/blog-3.jpg";
import blog4 from "@/assets/blog-4.jpg";
import blog5 from "@/assets/blog-5.jpg";

const blogPostsData = [
  {
    id: 1,
    title: "The Art of Sustainable Ceramic Design",
    excerpt: "Explore how traditional ceramic techniques meet modern sustainability practices in our studio.",
    image: blog5,
    date: "2025-01-10",
    readTime: "5 min read",
    category: "Sustainability",
    content: `
      <p>In our studio, sustainability isn't just a buzzword—it's woven into every step of our creative process. From sourcing local clay to implementing energy-efficient kiln firing schedules, we're committed to creating beautiful ceramics while honoring our planet.</p>

      <h2>Sourcing Sustainable Materials</h2>
      <p>We work directly with local clay suppliers who practice responsible extraction methods. Our glazes are formulated using non-toxic materials, ensuring that both our artisans and the environment are protected throughout the production process.</p>

      <h2>Energy-Efficient Practices</h2>
      <p>Our studio utilizes modern electric kilns that are significantly more energy-efficient than traditional gas-fired alternatives. We batch our firings to maximize efficiency and minimize energy consumption. Additionally, we've invested in solar panels to offset our studio's energy needs.</p>

      <h2>Zero-Waste Philosophy</h2>
      <p>Every bit of clay matters. We reclaim all scrap clay and trimmings, reconstituting them for future projects. Even broken pieces find new life as mosaic materials or ground down to create textures in new works.</p>

      <h2>The Future of Sustainable Ceramics</h2>
      <p>As we look forward, we're constantly exploring new ways to reduce our environmental impact. From biodegradable packaging to carbon-neutral shipping options, we're committed to evolving our practices to meet the challenges of our time.</p>
    `,
  },
  {
    id: 2,
    title: "How to Care for Handcrafted Textiles",
    excerpt: "Essential tips for maintaining the beauty and longevity of your artisan textile pieces.",
    image: blog2,
    date: "2025-01-05",
    readTime: "4 min read",
    category: "Care Guide",
    content: `
      <p>Handcrafted textiles are investments that, with proper care, can last for generations. Here's everything you need to know about maintaining these precious pieces.</p>

      <h2>Understanding Your Textile</h2>
      <p>Before cleaning any handcrafted textile, identify the fiber content. Natural fibers like cotton, linen, and wool each require different care approaches. Check any care labels that came with your piece.</p>

      <h2>Washing Guidelines</h2>
      <p>For most natural fiber textiles, hand washing in cool water with a gentle, pH-neutral detergent is ideal. Avoid harsh chemicals and bleach. If machine washing is necessary, use a gentle cycle in a mesh bag.</p>

      <h2>Drying and Storage</h2>
      <p>Air drying is always preferred for handcrafted textiles. Lay flat or hang to dry away from direct sunlight. For storage, keep textiles in breathable cotton bags in a cool, dry place. Avoid plastic containers which can trap moisture.</p>

      <h2>Handling Stains</h2>
      <p>Address stains immediately by blotting (never rubbing) with a clean, damp cloth. For stubborn stains, consult a professional textile cleaner familiar with handcrafted items.</p>
    `,
  },
  {
    id: 3,
    title: "Behind the Scenes: Our Creative Process",
    excerpt: "Take a journey through our studio and discover how each piece comes to life.",
    image: blog3,
    date: "2024-12-28",
    readTime: "6 min read",
    category: "Studio Life",
    content: `
      <p>Every piece that leaves our studio carries within it hours of careful work, creative decisions, and artisan expertise. Let us take you behind the scenes of our creative process.</p>

      <h2>Inspiration and Design</h2>
      <p>Our creative journey begins with inspiration drawn from nature, architecture, and everyday life. We sketch, experiment, and refine our ideas before moving to the making stage. Some designs emerge quickly; others evolve over months of exploration.</p>

      <h2>The Making Process</h2>
      <p>Whether we're working with clay, fiber, or wood, each material demands its own rhythm and respect. We use traditional hand-building techniques alongside modern tools, always prioritizing the unique character that comes from handcrafted work.</p>

      <h2>Quality Control</h2>
      <p>Each piece undergoes rigorous quality inspection. We examine structural integrity, finish quality, and overall aesthetic. Only pieces that meet our high standards bear our studio mark.</p>

      <h2>The Joy of Creation</h2>
      <p>What keeps us coming back to the studio day after day is the simple joy of making. There's something profound about transforming raw materials into functional beauty through skill and intention.</p>
    `,
  },
  {
    id: 4,
    title: "Gift Guide: Perfect Handmade Presents",
    excerpt: "Thoughtfully curated gift ideas for every occasion and loved one.",
    image: blog4,
    date: "2024-12-15",
    readTime: "7 min read",
    category: "Gift Guide",
    content: `
      <p>Finding the perfect gift is an art form in itself. Handcrafted pieces carry an extra layer of meaning, showing the recipient that you've chosen something made with care and intention.</p>

      <h2>For the Home Enthusiast</h2>
      <p>Consider ceramic vessels, handwoven textiles, or wooden serving pieces. These functional artworks elevate everyday moments into something special. They're perfect for housewarmings or anyone who appreciates beautiful, useful objects.</p>

      <h2>For the Mindful Minimalist</h2>
      <p>Simple, elegant pieces with clean lines and natural materials resonate with those who value quality over quantity. Think minimalist vases, natural fiber baskets, or understated ceramic collections.</p>

      <h2>For the Art Collector</h2>
      <p>Limited edition pieces and mixed media sculptures make exceptional gifts for those with an eye for contemporary craft. These investment pieces become treasured parts of a collection.</p>

      <h2>The Art of Gift Presentation</h2>
      <p>We believe presentation is part of the gift. Each piece is carefully wrapped in sustainable materials, with a note about the artisan and the making process. This transforms the gift into an experience.</p>
    `,
  },
  {
    id: 5,
    title: "Why Handmade Crafts Matter in 2025",
    excerpt: "The importance of supporting local artisans and choosing handmade over mass-produced.",
    image: blog1,
    date: "2024-12-01",
    readTime: "5 min read",
    category: "Philosophy",
    content: `
      <p>In an age of mass production and fast consumption, handmade crafts represent something profoundly important: human connection, traditional skill, and sustainable creation.</p>

      <h2>Preserving Traditional Skills</h2>
      <p>Every handcrafted piece helps keep traditional artisan skills alive. These techniques, passed down through generations, represent cultural heritage and human ingenuity. By choosing handmade, you're voting for the preservation of these practices.</p>

      <h2>Supporting Local Economies</h2>
      <p>When you purchase from artisans, your money goes directly to skilled makers in your community. This supports local economies and helps create sustainable livelihoods for creative professionals.</p>

      <h2>Environmental Impact</h2>
      <p>Handmade goods typically have a smaller environmental footprint than mass-produced alternatives. They're made in small batches, often from sustainable or recycled materials, and built to last rather than be quickly replaced.</p>

      <h2>The Human Element</h2>
      <p>Perhaps most importantly, handmade crafts carry the mark of their maker. Each piece is unique, bearing the subtle variations that come from human hands. This creates a connection between maker and owner that transcends simple commerce.</p>

      <h2>A Call to Conscious Consumption</h2>
      <p>Choosing handmade is about being intentional with your purchases. It's about valuing quality, story, and sustainability over convenience and low prices. It's a small way we can all contribute to a more thoughtful, connected world.</p>
    `,
  },
];

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const post = blogPostsData.find((p) => p.id === parseInt(id || "0"));

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-serif font-bold mb-4">Post Not Found</h1>
          <Button onClick={() => navigate("/")}>Return Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="pt-24 pb-20">
        <article className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            className="mb-8"
            onClick={() => navigate("/#blog")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Journal
          </Button>

          {/* Hero Image */}
          <div className="relative aspect-video overflow-hidden rounded-lg mb-8">
            <img
              src={post.image}
              alt={`${post.title} - Featured blog post image`}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Post Header */}
          <div className="max-w-3xl mx-auto mb-12">
            <p className="text-sm text-primary uppercase tracking-wider mb-4">
              {post.category}
            </p>
            <h1 className="text-4xl sm:text-5xl font-serif font-bold mb-6">
              {post.title}
            </h1>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground mb-6">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(post.date).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.readTime}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Link copied to clipboard!");
              }}
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share Article
            </Button>
          </div>

          {/* Post Content */}
          <div 
            className="max-w-3xl mx-auto prose prose-lg prose-headings:font-serif prose-headings:font-bold prose-p:text-muted-foreground prose-p:leading-relaxed prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-4"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* CTA */}
          <div className="max-w-3xl mx-auto mt-16 pt-12 border-t text-center">
            <h3 className="text-2xl font-serif font-bold mb-4">
              Interested in our work?
            </h3>
            <p className="text-muted-foreground mb-6">
              Explore our collection or get in touch to discuss custom commissions
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => navigate("/#store")}>
                View Collection
              </Button>
              <Button variant="outline" onClick={() => navigate("/#contact")}>
                Contact Us
              </Button>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
