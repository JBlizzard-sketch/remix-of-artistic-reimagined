import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowLeft, Package, ClipboardList, BarChart3, Tag } from "lucide-react";
import { AdminOrders } from "@/components/AdminOrders";
import { AdminAnalytics } from "@/components/AdminAnalytics";
import { AdminProductForm } from "@/components/AdminProductForm";
import { getProductImageUrl } from "@/lib/product-image";
import { AdminDiscountCodes } from "@/components/AdminDiscountCodes";

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  description: string | null;
  category: string | null;
  badge: string | null;
  materials: string | null;
  dimensions: string | null;
  care_instructions: string | null;
}

const emptyProduct = {
  name: "",
  price: 0,
  image_url: "",
  description: "",
  category: "",
  badge: "",
  materials: "",
  dimensions: "",
  care_instructions: "",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAdmin();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate("/");
      toast.error("Access denied. Admin privileges required.");
    }
  }, [authLoading, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) fetchProducts();
  }, [isAdmin]);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setProducts(data || []);
    setIsLoading(false);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setForm(emptyProduct);
    setDialogOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: product.price,
      image_url: product.image_url || "",
      description: product.description || "",
      category: product.category || "",
      badge: product.badge || "",
      materials: product.materials || "",
      dimensions: product.dimensions || "",
      care_instructions: product.care_instructions || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    if (form.price <= 0) {
      toast.error("Price must be greater than 0.");
      return;
    }

    setIsSaving(true);
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      badge: form.badge.trim() || null,
      materials: form.materials.trim() || null,
      dimensions: form.dimensions.trim() || null,
      care_instructions: form.care_instructions.trim() || null,
    };

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);
        if (error) throw error;
        toast.success("Product updated!");
      } else {
        const { data: newProduct, error } = await supabase.from("products").insert(payload).select("id").single();
        if (error) throw error;

        // Save pending gallery images for new product
        const pendingImages = (window as any).__pendingGalleryImages || [];
        for (const img of pendingImages) {
          await supabase.from("product_images").insert({
            product_id: newProduct.id,
            image_url: img.image_url,
            display_order: img.display_order,
          });
        }
        (window as any).__pendingGalleryImages = [];

        toast.success("Product created!");
      }
      setDialogOpen(false);
      await fetchProducts();
    } catch (error: any) {
      toast.error(error.message || "Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete product.");
    } else {
      toast.success("Product deleted.");
      await fetchProducts();
    }
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Checking access...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-serif font-bold">Admin Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="analytics">
          <TabsList className="mb-6">
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-2">
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-2">
              <ClipboardList className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="discounts" className="gap-2">
              <Tag className="h-4 w-4" />
              Discounts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                {products.length} product{products.length !== 1 ? "s" : ""}
              </p>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingProduct ? "Edit Product" : "Add New Product"}
                    </DialogTitle>
                  </DialogHeader>
                  <AdminProductForm
                    form={form}
                    setForm={setForm}
                    onSave={handleSave}
                    isSaving={isSaving}
                    isEditing={!!editingProduct}
                    productId={editingProduct?.id}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {isLoading ? (
              <p className="text-muted-foreground">Loading products...</p>
            ) : products.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground">No products yet. Add your first product above.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {products.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-16 w-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        <img
                          src={getProductImageUrl(product.image_url)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                          onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{product.name}</h3>
                          {product.badge && (
                            <Badge variant="secondary" className="text-xs">{product.badge}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">
                            £{product.price.toLocaleString()}
                          </span>
                          {product.category && <span>• {product.category}</span>}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button variant="outline" size="icon" onClick={() => openEdit(product)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="orders">
            <AdminOrders />
          </TabsContent>

          <TabsContent value="analytics">
            <AdminAnalytics />
          </TabsContent>

          <TabsContent value="discounts">
            <AdminDiscountCodes />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
