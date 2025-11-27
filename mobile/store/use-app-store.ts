import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { setAuthToken } from '@/lib/api';

export type UserRole = 'farmer' | 'dealer';
export type ThemePreference = 'system' | 'light' | 'dark';

export type Coordinates = {
  lat: number;
  lng: number;
};

export type FarmerField = {
  id: string;
  name: string;
  sizeHa: number;
  stage: string;
  location: string;
  lat?: number | null;
  lng?: number | null;
};

export type DealerProduct = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  priceUsd: number;
};

export type DealerOrder = {
  id: string;
  farmerName: string;
  productName: string;
  quantity: number;
  status: 'pending' | 'confirmed' | 'fulfilled';
};

export type CatalogProduct = {
  id: string;
  name: string;
  dealerId: string;
  dealerName: string;
  location: string;
  priceUsd: number;
  availability: number;
};

type AppState = {
  accessToken: string | null;
  userEmail: string;
  role: UserRole | null;
  displayName: string;
  themePreference: ThemePreference;
  notificationsEnabled: boolean;
  farmerLocation: string;
  farmerCoordinates: Coordinates | null;
  fields: FarmerField[];
  dealerLocation: string;
  dealerCoordinates: Coordinates | null;
  dealerProducts: DealerProduct[];
  dealerOrders: DealerOrder[];
  dealerSales: {
    soldToday: number;
    soldMonth: number;
    ordersPending: number;
  };
  productCatalog: CatalogProduct[];
  dealerRatings: Record<string, number>;
  farmerRatings: Record<string, number>;
  setSession: (session: { token: string; role: UserRole; displayName: string; email: string }) => void;
  setThemePreference: (themePreference: ThemePreference) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setFarmerLocation: (location: string, coordinates?: Coordinates | null) => void;
  setFields: (fields: FarmerField[]) => void;
  addField: (field: FarmerField) => void;
  updateField: (id: string, updates: Partial<FarmerField>) => void;
  removeField: (id: string) => void;
  setDealerLocation: (location: string, coordinates?: Coordinates | null) => void;
  addDealerProduct: (product: Omit<DealerProduct, 'id'>) => void;
  updateDealerProduct: (id: string, updates: Partial<DealerProduct>) => void;
  removeDealerProduct: (id: string) => void;
  setDealerOrders: (orders: DealerOrder[]) => void;
  updateDealerSales: (changes: Partial<AppState['dealerSales']>) => void;
  updateProfileName: (name: string) => void;
  rateDealer: (dealerId: string, rating: number) => void;
  rateFarmer: (farmerName: string, rating: number) => void;
  logout: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      accessToken: null,
      userEmail: '',
      role: null,
      displayName: '',
      themePreference: 'system',
      notificationsEnabled: false,
      farmerLocation: '',
      farmerCoordinates: null,
      fields: [
        {
          id: 'field-1',
          name: 'Ward 12 North',
          sizeHa: 1.2,
          stage: 'Vegetative growth (Week 3)',
          location: 'Ward 12, Goromonzi',
        },
      ],
      dealerLocation: '',
      dealerCoordinates: null,
      dealerProducts: [
        { id: 'prod-1', name: 'Ridomil Gold 68WG', quantity: 40, unit: 'kg', priceUsd: 18 },
        { id: 'prod-2', name: 'Compound S (7:21:7)', quantity: 120, unit: 'bags', priceUsd: 32 },
      ],
      dealerOrders: [
        { id: 'order-1', farmerName: 'Kuda Nyoni', productName: 'Compound S (7:21:7)', quantity: 25, status: 'pending' },
        { id: 'order-2', farmerName: 'Rutendo Chari', productName: 'Ridomil Gold 68WG', quantity: 5, status: 'confirmed' },
      ],
      dealerSales: {
        soldToday: 14,
        soldMonth: 210,
        ordersPending: 3,
      },
      productCatalog: [
        {
          id: 'catalog-1',
          name: 'Ridomil Gold 68WG',
          dealerId: 'techseed',
          dealerName: 'TechSeed Agro',
          location: 'Ruwa Growth Point',
          priceUsd: 18,
          availability: 40,
        },
        {
          id: 'catalog-2',
          name: 'Compound S (7:21:7)',
          dealerId: 'techseed',
          dealerName: 'TechSeed Agro',
          location: 'Ruwa Growth Point',
          priceUsd: 32,
          availability: 120,
        },
        {
          id: 'catalog-3',
          name: 'Certified BP1 Seed (50kg)',
          dealerId: 'ziminputs',
          dealerName: 'ZimInputs Hub',
          location: 'Murehwa Centre',
          priceUsd: 45,
          availability: 60,
        },
      ],
      dealerRatings: {},
      farmerRatings: {},
      setSession: ({ token, role, displayName, email }) => {
        setAuthToken(token);
        set({
          accessToken: token,
          role,
          displayName,
          userEmail: email,
        });
      },
      setThemePreference: (themePreference) => set({ themePreference }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setFarmerLocation: (location, coordinates = null) => set({ farmerLocation: location, farmerCoordinates: coordinates }),
      setFields: (fields) => set({ fields }),
      addField: (field) =>
        set((state) => ({
          fields: [field, ...state.fields.filter((existing) => existing.id !== field.id)],
        })),
      updateField: (id, updates) =>
        set((state) => ({
          fields: state.fields.map((field) => (field.id === id ? { ...field, ...updates } : field)),
        })),
      removeField: (id) =>
        set((state) => ({
          fields: state.fields.filter((field) => field.id !== id),
        })),
      setDealerLocation: (location, coordinates = null) => set({ dealerLocation: location, dealerCoordinates: coordinates }),
      addDealerProduct: (product) =>
        set((state) => ({
          dealerProducts: [{ id: `prod-${Date.now()}`, ...product }, ...state.dealerProducts],
        })),
      updateDealerProduct: (id, updates) =>
        set((state) => ({
          dealerProducts: state.dealerProducts.map((product) => (product.id === id ? { ...product, ...updates } : product)),
        })),
      removeDealerProduct: (id) =>
        set((state) => ({
          dealerProducts: state.dealerProducts.filter((product) => product.id !== id),
        })),
      setDealerOrders: (orders) => set({ dealerOrders: orders }),
      updateDealerSales: (changes) =>
        set((state) => ({
          dealerSales: { ...state.dealerSales, ...changes },
        })),
      updateProfileName: (name) => set({ displayName: name }),
      rateDealer: (dealerId, rating) =>
        set((state) => ({
          dealerRatings: { ...state.dealerRatings, [dealerId]: rating },
        })),
      rateFarmer: (farmerName, rating) =>
        set((state) => ({
          farmerRatings: { ...state.farmerRatings, [farmerName]: rating },
        })),
      logout: () =>
        set(() => {
          setAuthToken(null);
          return {
            accessToken: null,
            userEmail: '',
            role: null,
            displayName: '',
            notificationsEnabled: false,
            farmerLocation: '',
            farmerCoordinates: null,
            fields: [],
            dealerLocation: '',
            dealerCoordinates: null,
            dealerProducts: [],
            dealerOrders: [],
            dealerSales: { soldToday: 0, soldMonth: 0, ordersPending: 0 },
            productCatalog: [],
            dealerRatings: {},
            farmerRatings: {},
          };
        }),
    }),
    {
      name: 'agrisphere-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        userEmail: state.userEmail,
        role: state.role,
        displayName: state.displayName,
        themePreference: state.themePreference,
        notificationsEnabled: state.notificationsEnabled,
        farmerLocation: state.farmerLocation,
        farmerCoordinates: state.farmerCoordinates,
        fields: state.fields,
        dealerLocation: state.dealerLocation,
        dealerCoordinates: state.dealerCoordinates,
        dealerProducts: state.dealerProducts,
        dealerOrders: state.dealerOrders,
        dealerSales: state.dealerSales,
        productCatalog: state.productCatalog,
        dealerRatings: state.dealerRatings,
        farmerRatings: state.farmerRatings,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) {
          setAuthToken(state.accessToken);
        }
      },
    },
  ),
);

