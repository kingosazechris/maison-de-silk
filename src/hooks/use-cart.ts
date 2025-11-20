"use client"

import { useState, useEffect } from 'react';
import { Cart, CartItem, getCart, addToCart as addToCartUtil, removeFromCart as removeFromCartUtil, updateCartItemQuantity as updateCartItemQuantityUtil, clearCart as clearCartUtil, getCartTotal, getCartItemCount } from '@/lib/cart';

export function useCart() {
  const [cart, setCart] = useState<Cart>({ items: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setCart(getCart());
    setIsLoading(false);
  }, []);

  const addToCart = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    const newCart = addToCartUtil(item);
    setCart(newCart);
  };

  const removeFromCart = (skuId: number) => {
    const newCart = removeFromCartUtil(skuId);
    setCart(newCart);
  };

  const updateQuantity = (skuId: number, quantity: number) => {
    const newCart = updateCartItemQuantityUtil(skuId, quantity);
    setCart(newCart);
  };

  const clearCart = () => {
    clearCartUtil();
    setCart({ items: [] });
  };

  return {
    cart,
    isLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    total: getCartTotal(cart),
    itemCount: getCartItemCount(cart),
  };
}
