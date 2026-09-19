import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStorageItem, setStorageItem, subscribeStorage } from '../services/storageService';

const STORAGE_KEY = 'haventra_saved_vendors';

interface FavoritesContextType {
  savedVendorIds: string[];
  isSaved: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedVendorIds, setSavedVendorIds] = useState<string[]>(() => 
    getStorageItem<string[]>(STORAGE_KEY, ['hall-thiruvarur-royal', 'hall-thanjavur-heritage'])
  );

  useEffect(() => {
    const unsubscribe = subscribeStorage<string[]>(STORAGE_KEY, (updated) => {
      setSavedVendorIds(updated);
    });
    return unsubscribe;
  }, []);

  const isSaved = (id: string) => savedVendorIds.includes(id);

  const toggleFavorite = (id: string) => {
    let next: string[];
    if (savedVendorIds.includes(id)) {
      next = savedVendorIds.filter(item => item !== id);
    } else {
      next = [...savedVendorIds, id];
    }
    setSavedVendorIds(next);
    setStorageItem(STORAGE_KEY, next);
  };

  return (
    <FavoritesContext.Provider value={{ savedVendorIds, isSaved, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
