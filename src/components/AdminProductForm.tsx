import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload, X, ImageIcon, GripVertical, Plus } from "lucide-react";
import { getProductImageUrl } from "@/lib/product-image";

interface ProductFormData {
  name: string;
  price: number;
  image_url: string;
  description: string;
  category: string;
  badge: string;
  materials: string;
  dimensions: string;
  care_instructions: string;
}

interface GalleryImage {
  id?: string;
  image_url: string;
  display_order: number;
}

interface AdminProductFormProps {
  form: ProductFormData;
  setForm: (form: ProductFormData) => void;
  onSave: () => void;
  isSaving: boolean;
  isEditing: boolean;
  productId?: string | null;
}

export const AdminProductForm = ({
  form,
  setForm,
  onSave,
  isSaving,
  isEditing,
  productId,
}: AdminProductFormProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Load existing gallery images when editing
  useEffect(() => {
    if (productId && isEditing) {
      setIsLoadingGallery(true);
      supabase
        .from("product_images")
        .select("id, image_url, display_order")
        .eq("product_id", productId)
        .order("display_order")
        .then(({ data }) => {
          setGalleryImages(data || []);
          setIsLoadingGallery(false);
        });
    } else {
      setGalleryImages([]);
    }
  }, [productId, isEditing]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB.");
      return;
    }

    setIsUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(fileName, file, { upsert: true });
      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      setForm({ ...form, image_url: urlData.publicUrl });
      toast.success("Image uploaded!");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newImages: GalleryImage[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) continue;
        if (file.size > 5 * 1024 * 1024) continue;

        const ext = file.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("product-images")
          .upload(fileName, file, { upsert: true });
        if (error) throw error;

        const { data: urlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);

        newImages.push({
          image_url: urlData.publicUrl,
          display_order: galleryImages.length + newImages.length,
        });
      }

      // If editing an existing product, insert immediately
      if (productId) {
        for (const img of newImages) {
          await supabase.from("product_images").insert({
            product_id: productId,
            image_url: img.image_url,
            display_order: img.display_order,
          });
        }
        // Refresh gallery
        const { data } = await supabase
          .from("product_images")
          .select("id, image_url, display_order")
          .eq("product_id", productId)
          .order("display_order");
        setGalleryImages(data || []);
      } else {
        setGalleryImages([...galleryImages, ...newImages]);
      }

      toast.success(`${newImages.length} image${newImages.length !== 1 ? "s" : ""} added!`);
    } catch (error: any) {
      toast.error(error.message || "Failed to upload gallery images.");
    } finally {
      setIsUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const removeGalleryImage = async (index: number) => {
    const img = galleryImages[index];
    if (img.id && productId) {
      await supabase.from("product_images").delete().eq("id", img.id);
    }
    const updated = galleryImages.filter((_, i) => i !== index).map((g, i) => ({ ...g, display_order: i }));
    setGalleryImages(updated);

    // Update display_order in DB for remaining
    if (productId) {
      for (const g of updated) {
        if (g.id) {
          await supabase.from("product_images").update({ display_order: g.display_order }).eq("id", g.id);
        }
      }
    }
  };

  // Expose gallery images for parent to save on create
  // We store them on a data attribute that the parent reads
  useEffect(() => {
    (window as any).__pendingGalleryImages = galleryImages.filter(g => !g.id);
  }, [galleryImages]);

  const previewUrl = getProductImageUrl(form.image_url || null);

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1">
        <Label>Name *</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          maxLength={200}
        />
      </div>
      <div className="space-y-1">
        <Label>Price (£) *</Label>
        <Input
          type="number"
          min={0}
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: parseFloat(e.target.value) || 0 })
          }
        />
      </div>

      {/* Main image upload */}
      <div className="space-y-2">
        <Label>Main Image</Label>
        <div className="flex items-start gap-4">
          <div className="h-24 w-24 rounded-md overflow-hidden bg-muted flex-shrink-0 border border-border flex items-center justify-center">
            {form.image_url ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="h-full w-full object-cover"
                onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
              />
            ) : (
              <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="gap-2"
              >
                <Upload className="h-3.5 w-3.5" />
                {isUploading ? "Uploading..." : "Upload"}
              </Button>
              {form.image_url && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm({ ...form, image_url: "" })}
                  className="text-muted-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Input
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="product-1.jpg or paste a URL"
              className="h-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Gallery images */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Gallery Images</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => galleryInputRef.current?.click()}
            disabled={isUploading}
            className="gap-1.5 h-7 text-xs"
          >
            <Plus className="h-3 w-3" />
            Add Photos
          </Button>
        </div>
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleGalleryUpload}
          className="hidden"
        />

        {isLoadingGallery ? (
          <p className="text-xs text-muted-foreground">Loading gallery...</p>
        ) : galleryImages.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No gallery images yet. Add photos for customers to browse through.
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {galleryImages.map((img, i) => (
              <div key={img.id || i} className="relative group aspect-square bg-muted overflow-hidden rounded-sm border border-border">
                <img
                  src={getProductImageUrl(img.image_url)}
                  alt={`Gallery ${i + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = "/placeholder.svg"; }}
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(i)}
                  className="absolute top-1 right-1 p-0.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
                <span className="absolute bottom-1 left-1 bg-background/80 text-[9px] px-1 rounded font-mono">
                  {i + 1}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <Label>Category</Label>
        <Input
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label>Badge</Label>
        <Input
          value={form.badge}
          onChange={(e) => setForm({ ...form, badge: e.target.value })}
          placeholder="New, Sale, etc."
        />
      </div>
      <div className="space-y-1">
        <Label>Description</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          maxLength={2000}
        />
      </div>
      <div className="space-y-1">
        <Label>Materials</Label>
        <Input
          value={form.materials}
          onChange={(e) => setForm({ ...form, materials: e.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label>Dimensions</Label>
        <Input
          value={form.dimensions}
          onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label>Care Instructions</Label>
        <Textarea
          value={form.care_instructions}
          onChange={(e) =>
            setForm({ ...form, care_instructions: e.target.value })
          }
          rows={2}
          maxLength={1000}
        />
      </div>
      <Button className="w-full" onClick={onSave} disabled={isSaving}>
        {isSaving
          ? "Saving..."
          : isEditing
          ? "Update Product"
          : "Create Product"}
      </Button>
    </div>
  );
};
