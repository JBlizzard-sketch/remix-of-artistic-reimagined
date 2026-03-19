import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import { DollarSign, ShoppingCart, TrendingUp, Package } from "lucide-react";

interface Order {
  id: string;
  total: number;
  status: string;
  created_at: string | null;
}

interface OrderItem {
  quantity: number;
  price: number;
  product_id: string;
  products?: { name: string } | null;
}

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(220, 70%, 55%)",
  "hsl(340, 65%, 50%)",
  "hsl(160, 55%, 45%)",
];

const revenueChartConfig: ChartConfig = {
  revenue: { label: "Revenue (KES)", color: "hsl(var(--primary))" },
};

const ordersChartConfig: ChartConfig = {
  orders: { label: "Orders", color: "hsl(var(--primary))" },
};

export const AdminAnalytics = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [ordersRes, itemsRes] = await Promise.all([
        supabase.from("orders").select("id, total, status, created_at").order("created_at", { ascending: true }),
        supabase.from("order_items").select("quantity, price, product_id, products(name)"),
      ]);
      if (ordersRes.data) setOrders(ordersRes.data as Order[]);
      if (itemsRes.data) setOrderItems(itemsRes.data as OrderItem[]);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const activeOrders = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
    return { totalRevenue, totalOrders, avgOrderValue, activeOrders };
  }, [orders]);

  const revenueByDay = useMemo(() => {
    const last30 = subDays(new Date(), 30);
    const dayMap: Record<string, number> = {};
    for (let i = 0; i <= 30; i++) {
      const d = format(subDays(new Date(), 30 - i), "MMM d");
      dayMap[d] = 0;
    }
    orders.forEach((o) => {
      if (!o.created_at) return;
      const date = new Date(o.created_at);
      if (date >= startOfDay(last30)) {
        const key = format(date, "MMM d");
        if (key in dayMap) dayMap[key] += o.total;
      }
    });
    return Object.entries(dayMap).map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  const ordersByDay = useMemo(() => {
    const last30 = subDays(new Date(), 30);
    const dayMap: Record<string, number> = {};
    for (let i = 0; i <= 30; i++) {
      dayMap[format(subDays(new Date(), 30 - i), "MMM d")] = 0;
    }
    orders.forEach((o) => {
      if (!o.created_at) return;
      const date = new Date(o.created_at);
      if (date >= startOfDay(last30)) {
        const key = format(date, "MMM d");
        if (key in dayMap) dayMap[key]++;
      }
    });
    return Object.entries(dayMap).map(([date, orders]) => ({ date, orders }));
  }, [orders]);

  const topProducts = useMemo(() => {
    const productMap: Record<string, { name: string; revenue: number; qty: number }> = {};
    orderItems.forEach((item) => {
      const name = item.products?.name || "Unknown";
      const id = item.product_id;
      if (!productMap[id]) productMap[id] = { name, revenue: 0, qty: 0 };
      productMap[id].revenue += item.quantity * item.price;
      productMap[id].qty += item.quantity;
    });
    return Object.values(productMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orderItems]);

  const statusBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((o) => {
      map[o.status] = (map[o.status] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading analytics...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
              <p className="text-lg font-bold">£{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ShoppingCart className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Orders</p>
              <p className="text-lg font-bold">{stats.totalOrders}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Order Value</p>
              <p className="text-lg font-bold">£{Math.round(stats.avgOrderValue).toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Orders</p>
              <p className="text-lg font-bold">{stats.activeOrders}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={revenueChartConfig} className="h-[250px] w-full">
            <BarChart data={revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11 }} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Order Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Trends (30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ordersChartConfig} className="h-[220px] w-full">
              <LineChart data={ordersByDay}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="orders" stroke="var(--color-orders)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {statusBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data</p>
            ) : (
              <div className="h-[220px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {statusBreakdown.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Products by Revenue</CardTitle>
        </CardHeader>
        <CardContent>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No product data yet.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-sm font-mono text-muted-foreground w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.qty} sold</p>
                  </div>
                  <div className="h-2 flex-1 max-w-[200px] rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(product.revenue / topProducts[0].revenue) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm font-semibold whitespace-nowrap">
                    £{product.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
