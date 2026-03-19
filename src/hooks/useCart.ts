import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    image_url: string;
  };
}

interface LocalCartItem {
  product_id: string;
  quantity: number;
}

export const useCart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();

  const fetchCartItems = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setIsAuthenticated(false);
        // Load from localStorage for guest users
        const localCart = localStorage.getItem('guestCart');
        if (localCart) {
          const localItems: LocalCartItem[] = JSON.parse(localCart);
          // Fetch product details for each item
          const productIds = localItems.map(item => item.product_id);
          const { data: products } = await supabase
            .from('products')
            .select('id, name, price, image_url')
            .in('id', productIds);
          
          if (products) {
            const cartWithProducts = localItems.map((item, index) => ({
              id: `local-${index}`,
              product_id: item.product_id,
              quantity: item.quantity,
              product: products.find(p => p.id === item.product_id) || {
                id: item.product_id,
                name: 'Unknown',
                price: 0,
                image_url: ''
              }
            }));
            setCartItems(cartWithProducts);
          }
        } else {
          setCartItems([]);
        }
        setIsLoading(false);
        return;
      }

      setIsAuthenticated(true);
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          quantity,
          product:products(id, name, price, image_url)
        `)
        .eq('user_id', session.user.id);

      if (error) throw error;
      setCartItems(data as CartItem[]);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCartItems();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchCartItems();
    });

    return () => subscription.unsubscribe();
  }, []);

  const addToCart = async (productId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Guest cart - use localStorage
        const localCart = localStorage.getItem('guestCart');
        const items: LocalCartItem[] = localCart ? JSON.parse(localCart) : [];
        
        const existingIndex = items.findIndex(item => item.product_id === productId);
        if (existingIndex !== -1) {
          items[existingIndex].quantity += 1;
        } else {
          items.push({ product_id: productId, quantity: 1 });
        }
        
        localStorage.setItem('guestCart', JSON.stringify(items));
        await fetchCartItems();
        toast({
          title: "Added to cart",
          description: "Item has been added to your cart",
        });
        return;
      }

      const existingItem = cartItems.find(item => item.product_id === productId);

      if (existingItem) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existingItem.quantity + 1 })
          .eq('id', existingItem.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({ user_id: session.user.id, product_id: productId, quantity: 1 });

        if (error) throw error;
      }

      await fetchCartItems();
      toast({
        title: "Added to cart",
        description: "Item has been added to your cart",
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Guest cart
        const localCart = localStorage.getItem('guestCart');
        if (localCart) {
          const items: LocalCartItem[] = JSON.parse(localCart);
          const productId = cartItems.find(item => item.id === cartItemId)?.product_id;
          const filtered = items.filter(item => item.product_id !== productId);
          localStorage.setItem('guestCart', JSON.stringify(filtered));
          await fetchCartItems();
        }
        toast({
          title: "Removed from cart",
          description: "Item has been removed from your cart",
        });
        return;
      }

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', cartItemId);

      if (error) throw error;

      await fetchCartItems();
      toast({
        title: "Removed from cart",
        description: "Item has been removed from your cart",
      });
    } catch (error) {
      console.error('Error removing from cart:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity < 1) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Guest cart
        const localCart = localStorage.getItem('guestCart');
        if (localCart) {
          const items: LocalCartItem[] = JSON.parse(localCart);
          const productId = cartItems.find(item => item.id === cartItemId)?.product_id;
          const itemIndex = items.findIndex(item => item.product_id === productId);
          if (itemIndex !== -1) {
            items[itemIndex].quantity = quantity;
            localStorage.setItem('guestCart', JSON.stringify(items));
            await fetchCartItems();
          }
        }
        return;
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', cartItemId);

      if (error) throw error;

      await fetchCartItems();
    } catch (error) {
      console.error('Error updating quantity:', error);
      toast({
        title: "Error",
        description: "Failed to update quantity",
        variant: "destructive",
      });
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  };

  const clearCart = () => {
    localStorage.removeItem('guestCart');
    setCartItems([]);
  };

  return {
    cartItems,
    isLoading,
    isAuthenticated,
    addToCart,
    removeFromCart,
    updateQuantity,
    getTotalPrice,
    clearCart,
    cartCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
  };
};
