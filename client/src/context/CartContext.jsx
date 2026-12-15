import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'novacart_guest_cart';

const calculateGuestCart = (items = []) => {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    items: items.map((item) => ({
      ...item,
      lineTotal: Math.round((item.product?.price || 0) * item.quantity * 100) / 100,
    })),
    subtotal: Math.round(subtotal * 100) / 100,
    totalItems,
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0, totalItems: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      try {
        const guestItems = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
        setCart(calculateGuestCart(guestItems));
      } catch {
        setCart({ items: [], subtotal: 0, totalItems: 0 });
      }
      return;
    }

    setCartLoading(true);
    try {
      const guestRaw = localStorage.getItem(GUEST_CART_KEY);
      if (guestRaw) {
        const guestItems = JSON.parse(guestRaw);
        if (Array.isArray(guestItems) && guestItems.length > 0) {
          const merged = await cartService.mergeCart(
            guestItems.map((i) => ({
              productId: i.product._id,
              quantity: i.quantity,
            }))
          );
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(merged.cart);
          return;
        }
      }

      const data = await cartService.getCart();
      setCart(data.cart);
    } catch (error) {
      console.error('Cart load error:', error);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = async (product, quantity = 1) => {
    if (product.stock < 1) {
      toast.error('This product is out of stock');
      return;
    }

    if (!isAuthenticated) {
      const existing = [...cart.items];
      const idx = existing.findIndex((i) => i.product._id === product._id);
      if (idx > -1) {
        const nextQty = Math.min(product.stock, existing[idx].quantity + quantity);
        existing[idx] = { ...existing[idx], quantity: nextQty };
      } else {
        existing.push({
          product,
          quantity: Math.min(product.stock, quantity),
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(existing));
      setCart(calculateGuestCart(existing));
      toast.success(`${product.name} added to cart`);
      return;
    }

    try {
      const data = await cartService.addItem(product._id, quantity);
      setCart(data.cart);
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!isAuthenticated) {
      let existing = [...cart.items];
      if (quantity <= 0) {
        existing = existing.filter((i) => i.product._id !== productId);
      } else {
        existing = existing.map((i) =>
          i.product._id === productId
            ? { ...i, quantity: Math.min(i.product.stock, quantity) }
            : i
        );
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(existing));
      setCart(calculateGuestCart(existing));
      return;
    }

    try {
      const data = await cartService.updateItem(productId, quantity);
      setCart(data.cart);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) {
      const filtered = cart.items.filter((i) => i.product._id !== productId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(filtered));
      setCart(calculateGuestCart(filtered));
      toast.success('Item removed from cart');
      return;
    }

    try {
      const data = await cartService.removeItem(productId);
      setCart(data.cart);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart({ items: [], subtotal: 0, totalItems: 0 });
      return;
    }
    try {
      const data = await cartService.clearCart();
      setCart(data.cart);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
