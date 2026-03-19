import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tag, Copy, CheckCircle } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

interface ActivePromo {
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  expires_at: string | null;
}

export const PromoBanner = () => {
  const [promos, setPromos] = useState<ActivePromo[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromos = async () => {
      const { data } = await supabase
        .from("discount_codes")
        .select("code, discount_type, discount_value, min_order_amount, expires_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(3);

      if (data) {
        const now = new Date();
        const active = (data as ActivePromo[]).filter(
          (p) => !p.expires_at || new Date(p.expires_at) > now
        );
        setPromos(active);
      }
    };
    fetchPromos();
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (promos.length === 0) return null;

  return (
    <ScrollReveal className="mb-12">
      <div className="bg-accent/60 border border-border rounded-lg p-5">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold tracking-wide uppercase">Active Offers</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {promos.map((promo) => (
            <button
              key={promo.code}
              onClick={() => copyCode(promo.code)}
              className="group flex items-center gap-2 bg-background border border-border rounded-md px-4 py-2.5 hover:border-primary/40 transition-colors"
            >
              <span className="font-mono font-bold text-sm text-primary">{promo.code}</span>
              <span className="text-xs text-muted-foreground">
                {promo.discount_type === "percentage"
                  ? `${promo.discount_value}% off`
                  : `£${promo.discount_value.toLocaleString()} off`}
                {promo.min_order_amount > 0 &&
                  ` on orders over £${promo.min_order_amount.toLocaleString()}`}
              </span>
              {copiedCode === promo.code ? (
                <CheckCircle className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground mt-2">
          Click a code to copy • Apply at checkout
        </p>
      </div>
    </ScrollReveal>
  );
};
