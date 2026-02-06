import React, { createContext, useState, ReactNode, useContext, useMemo } from 'react';

// 1. Strict Interfaces for Type Safety
export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'electronics' | 'beauty' | 'fashion' | 'groceries' | 'accessories';
  rating: number;
  image: string;
}

export interface CartItem extends Product {
  qty: number;
}

interface AppContextType {
  cart: CartItem[];
  products: Product[];
  addToCart: (product: Product, quantity?: number) => void;
  updateQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void; // Added for the 🗑️ button
  clearCart: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
  theme: { background: string; text: string; card: string; primary: string };
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // 2. Product List
  const products: Product[] = [
    { id: '1', name: 'iPhone 13', price: 28000, category: 'electronics', rating: 4.9, image: 'https://powermaccenter.com/cdn/shop/files/iPhone_13_Midnight_PDP_Image_Position-1A__en-US.jpg?v=1754528364&width=1445' },
    { id: '2', name: 'Xiaomi WiFi Extender', price: 403, category: 'electronics', rating: 4.5, image: 'https://xiaomistoreph.com/cdn/shop/products/11_c55bbbb0-d03a-4c23-9661-2814786746d5_1024x1024.png?v=1749553752' },
    { id: '3', name: 'Asahi Air Fryer', price: 3835, category: 'electronics', rating: 4.7, image: 'https://asahiappliances.com/wp-content/uploads/2024/09/AF-800-Black-Hi-Res.png' },
    { id: '4', name: 'Camou Sunscreen', price: 500, category: 'beauty', rating: 4.6, image: 'https://medias.watsons.com.ph/publishing/WTCPH-50054566-front-zoom.jpg?version=1751932235' },
    { id: '5', name: 'Luxe Organix Moisturizer', price: 350, category: 'beauty', rating: 4.4, image: 'https://binibeauty.com/cdn/shop/files/luxeorganix-cicarescue-moisturizer-binibeauty-1.jpg?v=1725691166' },
    { id: '6', name: 'Dermorepubliq Toner', price: 200, category: 'beauty', rating: 4.8, image: 'https://storage.skinsort.com/j9ytj6vc8h2xjwrjggl3cmkgi3wm' },
    { id: '7', name: 'Hoodie Limited Edition KDA x TRUE DAMAGE', price: 450, category: 'fashion', rating: 5.0, image: 'https://static.invenglobal.com/upload/image/2020/11/24/i1606235340833431.png' },
    { id: '8', name: 'Spirit Blossom Festival Haori', price: 400, category: 'fashion', rating: 5.0, image: 'https://cdn.sanity.io/images/dsfx7636/consumer_products_live/ac8272c202e406d5f2eb336789569f6a6c9edbe2-1000x1000.png' },
    { id: '9', name: 'Converse Chuck', price: 3845, category: 'fashion', rating: 4.7, image: 'https://www.converse.ph/media/catalog/product/cache/ae7cee22ac1ff58c2794c87414f27b45/0/8/0803-CONA19147C005010-1.jpg' },
    { id: '10', name: 'Quicksilver Rocket Bucket Hat', price: 1112, category: 'fashion', rating: 4.5, image: 'https://quiksilver.com.ph/cdn/shop/files/1000510587_02_2048x.jpg?v=1746757231' },
    { id: '11', name: 'Vitamilk 1L', price: 150, category: 'groceries', rating: 4.8, image: 'https://foodpanda.dhmedia.io/image/darsktores-ph/flashgrocer/8851028001850.jpg?height=480' },
    { id: '12', name: 'Alaska Crema Asada', price: 33, category: 'groceries', rating: 4.6, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCtZ247zbIh0xFS-bxu-Y0tV2KR5Li7eJvvg&s' },
    { id: '13', name: 'Colgate Optic White', price: 237, category: 'groceries', rating: 4.4, image: 'https://shopsuki.ph/cdn/shop/files/109881057_1024x.jpg?v=1764155519' },
    { id: '14', name: 'Ray-Ban Glasses', price: 4753, category: 'accessories', rating: 4.9, image: 'https://m.media-amazon.com/images/I/51GYi1kNaBL._SL1000_.jpg' },
    { id: '15', name: 'Pandora Ring', price: 476, category: 'accessories', rating: 4.7, image: 'https://pandora.lucerneluxe.com/cdn/shop/products/HIGH_RGB_198289CZ_RGB_1024x1024@2x.jpg?v=1749659285' },
    { id: '16', name: 'AURORA Earring', price: 160, category: 'accessories', rating: 4.5, image: 'https://www.enchantedfinejewelry.com/cdn/shop/products/ERO2834P1WDSZA_2_259f9b6d-3d71-4ab4-848d-620f8328a0c8.jpg?v=1762457772' },
  ];

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id 
          ? { ...i, qty: i.qty + quantity } 
          : i
        );
      }
      return [...prev, { ...product, qty: quantity }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
    )); // Removed the .filter() here so 0 quantity items stay in the list
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const theme = useMemo(() => ({
    background: isDarkMode ? '#121212' : '#F5F5F5',
    text: isDarkMode ? '#FFFFFF' : '#000000',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    primary: '#007AFF'
  }), [isDarkMode]);

  return (
    <AppContext.Provider value={{ 
      cart, products, addToCart, updateQty, removeFromCart,
      clearCart: () => setCart([]), 
      toggleTheme: () => setIsDarkMode(!isDarkMode), 
      theme, isDarkMode 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}; 