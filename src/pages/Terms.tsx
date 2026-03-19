import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl">
          <Button
            variant="ghost"
            className="mb-8"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <h1 className="text-4xl sm:text-5xl font-serif font-bold mb-8">
            Terms of Service
          </h1>

          <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
            <p className="text-lg">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Agreement to Terms</h2>
              <p>
                By accessing and using the Aldgate & Co. website, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Use License</h2>
              <p>
                Permission is granted to temporarily view the materials (information or software) on Aldgate & Co.'s website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Modify or copy the materials</li>
                <li>Use the materials for any commercial purpose</li>
                <li>Attempt to reverse engineer any software on the site</li>
                <li>Remove any copyright or proprietary notations from the materials</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Product Information</h2>
              <p>
                We strive to provide accurate product descriptions and images. However, as all pieces are handcrafted, slight variations in color, size, and appearance may occur. These variations are part of the unique character of handmade items and are not considered defects.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Orders and Availability</h2>
              <p>
                All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order for any reason, including but not limited to product availability, errors in pricing or product information, or suspected fraud.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Intellectual Property</h2>
              <p>
                All content on this website, including but not limited to designs, text, graphics, logos, images, and software, is the property of Aldgate & Co. and is protected by international copyright and trademark laws. Unauthorized use of any materials may violate copyright, trademark, and other laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Custom Orders</h2>
              <p>
                Custom orders require a consultation and deposit. Once production begins, custom orders are non-refundable. Timelines provided are estimates and may vary depending on complexity and current workload.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Limitation of Liability</h2>
              <p>
                In no event shall Aldgate & Co. or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on this website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Modifications to Terms</h2>
              <p>
                Aldgate & Co. may revise these Terms of Service at any time without notice. By using this website, you are agreeing to be bound by the current version of these Terms of Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Contact Information</h2>
              <p>
                If you have any questions about these Terms of Service, please contact us at hello@aldgateandco.com.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Terms;
