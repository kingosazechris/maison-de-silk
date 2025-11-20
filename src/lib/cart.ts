export interface CartItem {
  skuId: number;
  productId: number;
  productName: string;
  variantName: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
}

export interface Cart {
  items: CartItem[];
}

const CART_STORAGE_KEY = 'maison-de-silk-cart';

export function getCart(): Cart {
  if (typeof window === 'undefined') {
    return { items: [] };
  }

  const stored = localStorage.getItem(CART_STORAGE_KEY);
  if (!stored) {
    return { items: [] };
  }

  try {
    return JSON.parse(stored);
  } catch {
    return { items: [] };
  }
}

export function saveCart(cart: Cart): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export function addToCart(item: Omit<CartItem, 'quantity'> & { quantity?: number }): Cart {
  const cart = getCart();
  const existingItemIndex = cart.items.findIndex(i => i.skuId === item.skuId);

  if (existingItemIndex >= 0) {
    cart.items[existingItemIndex].quantity += item.quantity || 1;
  } else {
    cart.items.push({ ...item, quantity: item.quantity || 1 });
  }

  saveCart(cart);
  return cart;
}

export function removeFromCart(skuId: number): Cart {
  const cart = getCart();
  cart.items = cart.items.filter(item => item.skuId !== skuId);
  saveCart(cart);
  return cart;
}

export function updateCartItemQuantity(skuId: number, quantity: number): Cart {
  const cart = getCart();
  const item = cart.items.find(i => i.skuId === skuId);
  
  if (item) {
    if (quantity <= 0) {
      return removeFromCart(skuId);
    }
    item.quantity = quantity;
    saveCart(cart);
  }
  
  return cart;
}

export function clearCart(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CART_STORAGE_KEY);
}

export function getCartTotal(cart: Cart): number {
  return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
}

export function getCartItemCount(cart: Cart): number {
  return cart.items.reduce((total, item) => total + item.quantity, 0);
}
