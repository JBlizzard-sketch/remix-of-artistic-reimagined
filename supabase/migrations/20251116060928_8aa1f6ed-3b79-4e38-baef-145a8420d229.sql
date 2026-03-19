-- Create products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  description TEXT,
  category TEXT,
  badge TEXT,
  materials TEXT,
  dimensions TEXT,
  care_instructions TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create cart_items table
CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Products are viewable by everyone
CREATE POLICY "Products are viewable by everyone"
ON public.products FOR SELECT
USING (true);

-- Users can view their own cart items
CREATE POLICY "Users can view their own cart items"
ON public.cart_items FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own cart items
CREATE POLICY "Users can insert their own cart items"
ON public.cart_items FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own cart items
CREATE POLICY "Users can update their own cart items"
ON public.cart_items FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own cart items
CREATE POLICY "Users can delete their own cart items"
ON public.cart_items FOR DELETE
USING (auth.uid() = user_id);

-- Insert initial product data
INSERT INTO public.products (id, name, price, description, category, badge, image_url) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Handwoven Basket', 11000, 'Beautiful handwoven basket perfect for storage or display', 'Baskets', 'Bestseller', 'product-1.jpg'),
('550e8400-e29b-41d4-a716-446655440002', 'Ceramic Vase', 5800, 'Elegant ceramic vase with traditional patterns', 'Pottery', 'New', 'product-2.jpg'),
('550e8400-e29b-41d4-a716-446655440003', 'Woven Wall Art', 15500, 'Stunning wall art piece made from natural fibers', 'Wall Art', 'Featured', 'product-3.jpg'),
('550e8400-e29b-41d4-a716-446655440004', 'Natural Fiber Basket', 9500, 'Versatile storage basket handcrafted from natural materials', 'Baskets', NULL, 'product-4.jpg'),
('550e8400-e29b-41d4-a716-446655440005', 'Clay Pot Set', 7200, 'Set of three beautifully crafted clay pots', 'Pottery', NULL, 'product-5.jpg'),
('550e8400-e29b-41d4-a716-446655440006', 'Decorative Wall Hanging', 12800, 'Intricate wall hanging with geometric patterns', 'Wall Art', 'Limited', 'product-6.jpg'),
('550e8400-e29b-41d4-a716-446655440007', 'Round Storage Basket', 8500, 'Practical round basket for everyday storage', 'Baskets', NULL, 'product-7.jpg'),
('550e8400-e29b-41d4-a716-446655440008', 'Handpainted Vase', 6500, 'Vibrant handpainted ceramic vase', 'Pottery', NULL, 'product-8.jpg'),
('550e8400-e29b-41d4-a716-446655440009', 'Tribal Wall Piece', 18500, 'Large tribal-inspired wall decoration', 'Wall Art', 'Premium', 'product-9.jpg'),
('550e8400-e29b-41d4-a716-446655440010', 'Woven Tray', 4800, 'Elegant serving tray with woven details', 'Baskets', NULL, 'product-10.jpg'),
('550e8400-e29b-41d4-a716-446655440011', 'Terracotta Planter', 5200, 'Traditional terracotta planter for plants', 'Pottery', NULL, 'product-11.jpg'),
('550e8400-e29b-41d4-a716-446655440012', 'Macrame Wall Art', 14500, 'Bohemian macrame wall hanging', 'Wall Art', NULL, 'product-12.jpg');