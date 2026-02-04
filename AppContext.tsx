import React, { createContext, useState, ReactNode, useContext } from 'react';

// Types
export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartItem extends Product {
  qty: number;
}

interface AppContextType {
  cart: CartItem[];
  products: Product[];
  addToCart: (product: Product) => void;
  updateQty: (id: string, delta: number) => void;
  clearCart: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
  theme: { background: string; text: string; card: string; primary: string };
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const products: Product[] = [
    { id: '1', name: 'Apple', price: 241 },
    { id: '2', name: 'Orange', price: 236 },
    { id: '3', name: 'Pear', price: 181 },
  ];

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
    ).filter(item => item.qty > 0));
  };

  const theme = {
    background: isDarkMode ? '#121212' : '#F5F5F5',
    text: isDarkMode ? '#FFFFFF' : '#000000',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    primary: '#007AFF'
  };

  return (
    <AppContext.Provider value={{ 
      cart, products, addToCart, updateQty, 
      clearCart: () => setCart([]), 
      toggleTheme: () => setIsDarkMode(!isDarkMode), 
      theme, isDarkMode 
    }}>
      {children}
    </AppContext.Provider>
  );
};

// Helper hook for cleaner code in screens
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};