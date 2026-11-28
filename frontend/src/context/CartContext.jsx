import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch {
      // ignore if unauthenticated
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds(new Set());
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlistIds(new Set((data.items || []).map((i) => i.id)));
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  async function addToCart(product_id, quantity = 1, selected_size = 'M', selected_color = 'Black') {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      return false;
    }
    try {
      const { data } = await api.post('/cart', {
        product_id,
        quantity,
        selected_size,
        selected_color,
      });
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
      toast.success('Added to bag');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to bag');
      return false;
    }
  }

  async function updateQuantity(itemId, quantity) {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update quantity');
    }
  }

  async function removeItem(itemId) {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
      toast.success('Removed from bag');
    } catch {
      toast.error('Failed to remove item');
    }
  }

  async function clearCart() {
    try {
      await api.delete('/cart');
      setItems([]);
      setSubtotal(0);
    } catch {
      // ignore
    }
  }

  async function toggleWishlist(productId) {
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post('/wishlist', { product_id: productId });
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (data.wishlisted) next.add(productId);
        else next.delete(productId);
        return next;
      });
      toast.success(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  }

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        cartCount,
        wishlistIds,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
