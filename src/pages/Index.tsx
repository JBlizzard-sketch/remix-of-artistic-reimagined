import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { FeaturedWork } from "@/components/FeaturedWork";
import { ProductCarousel } from "@/components/ProductCarousel";
import { Store } from "@/components/Store";
import { Testimonials } from "@/components/Testimonials";
import { Blog } from "@/components/Blog";
import { Newsletter } from "@/components/Newsletter";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { BackToTop } from "@/components/BackToTop";
import { MobileBottomNav } from "@/components/MobileBottomNav";

const Index = () => {
  return (
    <div className="min-h-screen pb-14 md:pb-0">
      <AnnouncementBar />
      <Navigation />
      <main>
        <Hero />
        <About />
        <FeaturedWork />
        <ProductCarousel />
        <Store />
        <Testimonials />
        <Blog />
        <Newsletter />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
      <MobileBottomNav />
    </div>
  );
};

export default Index;
