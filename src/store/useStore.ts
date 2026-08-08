import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  serverId?: string;
  minecraftCommands?: string[];
  image: string;
  price: number;
  salePrice: number;
  active: boolean;
  featured: boolean;
  displayOrder: number;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  description: string;
  active: boolean;
  displayOrder: number;
  image: string;
  serverId?: string;
}

export interface Server {
  id: string;
  name: string;
  slug: string;
  host: string;
  port: number;
  rconHost?: string;
  rconPort?: number;
  rconPassword?: string;
  edition: string;
  enabled: boolean;
  createdAt: string;
}

export interface Settings {
  backgroundUrl?: string;
  paymentQrUrl?: string;
  serverIp: string;
  logoUrl: string;
}

export interface SiteSettings {
  websiteName: string;
  browserTitle: string;
  faviconUrl: string;
  discordUrl: string;
  footerText: string;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  maintenanceEndTime?: string;
}

export interface Statistic {
  id: string;
  title: string;
  value: string;
  type: string;
  enabled: boolean;
  displayOrder: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface AppState {
  products: Product[];
  categories: Category[];
  servers: Server[];
  paymentMethods: any[];
  settings: Settings;
  siteSettings: SiteSettings;
  statistics: Statistic[];
  announcements: any[];
  cart: CartItem[];
  currency: string;
  language: string;
  
  setProducts: (products: Product[]) => void;
  setCategories: (categories: Category[]) => void;
  setServers: (servers: Server[]) => void;
  setPaymentMethods: (methods: any[]) => void;
  setSettings: (settings: Settings) => void;
  setSiteSettings: (settings: SiteSettings) => void;
  setStatistics: (stats: Statistic[]) => void;
  setAnnouncements: (announcements: any[]) => void;
  setCurrency: (curr: string) => void;
  setLanguage: (lang: string) => void;
  
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      products: [],
      categories: [],
      servers: [],
      paymentMethods: [],
      settings: { serverIp: 'play.volexmc.net', logoUrl: '', backgroundUrl: '' },
      siteSettings: {
        websiteName: 'VOLEXMC',
        browserTitle: 'VOLEXMC | Minecraft Network',
        faviconUrl: '',
        discordUrl: 'https://discord.gg/volexmc',
        footerText: '© 2026 VOLEXMC. All rights reserved. Not affiliated with Mojang AB.'
      },
      statistics: [],
      announcements: [],
      cart: [],
      currency: 'USD',
      language: 'en',
      
      setProducts: (products) => set({ products }),
      setCategories: (categories) => set({ categories }),
      setServers: (servers) => set({ servers }),
      setPaymentMethods: (paymentMethods) => set({ paymentMethods }),
      setSettings: (settings) => set({ settings }),
      setSiteSettings: (siteSettings) => set({ siteSettings }),
      setStatistics: (statistics) => set({ statistics }),
      setAnnouncements: (announcements) => set({ announcements }),
      setCurrency: (currency) => set({ currency }),
      setLanguage: (language) => set({ language }),
      
      addToCart: (product) => set((state) => {
        const existing = state.cart.find(item => item.product.id === product.id);
        if (existing) {
          return {
            cart: state.cart.map(item =>
              item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            )
          };
        }
        return { cart: [...state.cart, { product, quantity: 1 }] };
      }),
      
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter(item => item.product.id !== productId)
      })),
      
      updateQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map(item => 
          item.product.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
        )
      })),
      
      clearCart: () => set({ cart: [] }),
    }),
    {
      name: 'volexmc-store',
      partialize: (state) => ({ 
        cart: state.cart, 
        currency: state.currency, 
        language: state.language 
      }),
    }
  )
);
