import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Loader2, Tag, X, CheckCircle } from "lucide-react";
import { z } from "zod";

const shippingSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().min(1, "Phone is required").max(20),
  address: z.string().trim().min(1, "Address is required").max(500),
  notes: z.string().max(1000).optional(),
});

type ShippingForm = z.infer<typeof shippingSchema>;

interface AppliedDiscount {
  code: string;
  discount_type: string;
  discount_value: number;
  discountAmount: number;
}

const Checkout = () => {
  const { cartItems, isLoading, getTotalPrice, clearCart, isAuthenticated } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingForm, string>>>({});
  const [form, setForm] = useState<ShippingForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });

  // Promo code state
  const [promoCode, setPromoCode] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);

  const subtotal = getTotalPrice();
  const discountAmount = appliedDiscount?.discountAmount ?? 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleChange = (field: keyof ShippingForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const applyPromoCode = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) { setPromoError("Enter a promo code"); return; }

    setPromoLoading(true);
    setPromoError("");

    try {
      const { data, error } = await supabase
        .from("discount_codes")
        .select("*")
        .eq("code", code)
        .eq("is_active", true)
        .single();

      if (error || !data) {
        setPromoError("Invalid or inactive promo code");
        setPromoLoading(false);
        return;
      }

      // Check expiration
      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setPromoError("This promo code has expired");
        setPromoLoading(false);
        return;
      }

      // Check max uses
      if (data.max_uses && data.used_count >= data.max_uses) {
        setPromoError("This promo code has reached its usage limit");
        setPromoLoading(false);
        return;
      }

      // Check min order
      if (data.min_order_amount && subtotal < data.min_order_amount) {
        setPromoError(`Minimum order of £${data.min_order_amount.toLocaleString()} required`);
        setPromoLoading(false);
        return;
      }

      const calcDiscount = data.discount_type === "percentage"
        ? (subtotal * data.discount_value) / 100
        : data.discount_value;

      setAppliedDiscount({
        code: data.code,
        discount_type: data.discount_type,
        discount_value: data.discount_value,
        discountAmount: Math.min(calcDiscount, subtotal),
      });
    } catch {
      setPromoError("Failed to validate promo code");
    } finally {
      setPromoLoading(false);
    }
  };

  const removePromo = () => {
    setAppliedDiscount(null);
    setPromoCode("");
    setPromoError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = shippingSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ShippingForm, string>> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof ShippingForm;
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({
        title: "Sign in required",
        description: "Please sign in to place an order.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: session.user.id,
          total: finalTotal,
          shipping_name: result.data.name,
          shipping_email: result.data.email,
          shipping_phone: result.data.phone,
          shipping_address: result.data.address,
          notes: result.data.notes || null,
          discount_code: appliedDiscount?.code || null,
          discount_amount: discountAmount,
        })
        .select("id")
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.product.price,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Increment used_count for the discount code
      if (appliedDiscount) {
        const { data: codeData } = await supabase
          .from("discount_codes")
          .select("used_count")
          .eq("code", appliedDiscount.code)
          .single();
        if (codeData) {
          await supabase
            .from("discount_codes")
            .update({ used_count: (codeData.used_count as number) + 1 })
            .eq("code", appliedDiscount.code);
        }
      }

      // Clear cart items from DB
      if (isAuthenticated) {
        await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", session.user.id);
      }
      clearCart();

      toast({
        title: "Order placed!",
        description: `Your order #${order.id.slice(0, 8)} has been placed successfully.`,
      });
      navigate("/order-confirmation/" + order.id);
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="py-24 sm:py-32">
          <div className="container mx-auto px-4 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="py-24 sm:py-32">
          <div className="container mx-auto px-4 text-center space-y-4">
            <h1 className="text-4xl font-serif font-bold">No items to checkout</h1>
            <Button onClick={() => navigate("/cart")}>Go to Cart</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="py-24 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-5xl font-serif font-bold mb-8 sm:mb-12">Checkout</h1>

          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-4 sm:space-y-6 order-2 lg:order-1">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-2xl font-serif font-bold">Shipping Details</h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium">Full Name *</label>
                      <Input
                        value={form.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        placeholder="John Doe"
                      />
                      {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium">Email *</label>
                      <Input
                        type="email"
                        value={form.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        placeholder="john@example.com"
                      />
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium">Phone *</label>
                      <Input
                        value={form.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder="+254 700 000 000"
                      />
                      {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium">Shipping Address *</label>
                    <Textarea
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      placeholder="Street, City, Country"
                      rows={3}
                    />
                    {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium">Order Notes (optional)</label>
                    <Textarea
                      value={form.notes}
                      onChange={(e) => handleChange("notes", e.target.value)}
                      placeholder="Any special instructions..."
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order — £${finalTotal.toLocaleString()}`
                )}
              </Button>
            </form>

            <div className="lg:col-span-1 space-y-4 order-1 lg:order-2">
              <Card className="lg:sticky lg:top-24">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-2xl font-serif font-bold">Order Summary</h2>
                  <div className="divide-y">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex justify-between py-3 text-sm">
                        <div>
                          <p className="font-medium">{item.product.name}</p>
                          <p className="text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">
                          £{(item.product.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code Section */}
                  <div className="border-t pt-4">
                    {appliedDiscount ? (
                      <div className="flex items-center justify-between bg-accent/50 rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="text-sm font-medium">{appliedDiscount.code}</p>
                            <p className="text-xs text-muted-foreground">
                              {appliedDiscount.discount_type === "percentage"
                                ? `${appliedDiscount.discount_value}% off`
                                : `£${appliedDiscount.discount_value.toLocaleString()} off`}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={removePromo}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              value={promoCode}
                              onChange={(e) => {
                                setPromoCode(e.target.value.toUpperCase());
                                setPromoError("");
                              }}
                              placeholder="Promo code"
                              className="pl-9"
                              maxLength={30}
                              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromoCode())}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={applyPromoCode}
                            disabled={promoLoading}
                          >
                            {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                          </Button>
                        </div>
                        {promoError && (
                          <p className="text-xs text-destructive">{promoError}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Totals */}
                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>£{subtotal.toLocaleString()}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span>-£{discountAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">£{finalTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
