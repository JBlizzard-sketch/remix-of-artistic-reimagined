import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, Truck, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Shipping = () => {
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
            Shipping & Returns
          </h1>

          <div className="grid gap-8 mb-12">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Careful Packaging</h3>
                <p className="text-muted-foreground">
                  Each piece is carefully wrapped and packaged to ensure it arrives safely at your door.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Truck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Tracked Shipping</h3>
                <p className="text-muted-foreground">
                  All orders include tracking information so you can follow your package's journey.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <RotateCcw className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Returns Policy</h3>
                <p className="text-muted-foreground">
                  We want you to love your purchase. If you're not satisfied, we're here to help.
                </p>
              </div>
            </div>
          </div>

          <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Shipping Information</h2>
              
              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Processing Time</h3>
              <p>
                Most in-stock items ship within 3-5 business days. Custom or made-to-order pieces may take 2-4 weeks depending on complexity. We'll provide an estimated timeline during the ordering process.
              </p>

              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Shipping Rates</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Domestic Standard (5-7 business days):</strong> KES 1,500</li>
                <li><strong>Domestic Express (2-3 business days):</strong> KES 3,200</li>
                <li><strong>Free Standard Shipping:</strong> On orders over KES 19,500</li>
                <li><strong>International Shipping:</strong> Calculated at checkout based on destination</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Tracking</h3>
              <p>
                Once your order ships, you'll receive a tracking number via email. You can use this to monitor your package's progress.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Returns & Exchanges</h2>
              
              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Return Policy</h3>
              <p>
                We accept returns within 30 days of delivery for most items. To be eligible for a return:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Item must be unused and in the same condition you received it</li>
                <li>Item must be in its original packaging</li>
                <li>Include proof of purchase</li>
              </ul>
              <p className="mt-4">
                <strong>Please note:</strong> Custom or personalized items cannot be returned unless there's a defect or error on our part.
              </p>

              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Return Process</h3>
              <ol className="list-decimal pl-6 space-y-2">
                <li>Contact us at hello@aldgateandco.com to initiate a return</li>
                <li>We'll provide you with a return authorization and instructions</li>
                <li>Ship the item back using a trackable shipping method</li>
                <li>Once we receive and inspect the item, we'll process your refund</li>
              </ol>

              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Refunds</h3>
              <p>
                Refunds will be issued to the original payment method within 5-10 business days after we receive the returned item. Shipping costs are non-refundable unless the return is due to our error.
              </p>

              <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Exchanges</h3>
              <p>
                If you'd like to exchange an item, please follow the return process and place a new order for the item you'd like instead.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Damaged or Defective Items</h2>
              <p>
                If your item arrives damaged or defective, please contact us within 48 hours of delivery with photos of the damage. We'll work quickly to send you a replacement or issue a full refund, including return shipping costs.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">International Orders</h2>
              <p>
                International customers are responsible for any customs duties, taxes, or fees imposed by their country. These charges are not included in our shipping costs and are not refundable.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-serif font-bold text-foreground mt-8 mb-4">Questions?</h2>
              <p>
                If you have any questions about shipping or returns, please don't hesitate to reach out to us at hello@aldgateandco.com. We're here to help!
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Shipping;
