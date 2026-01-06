
import { Product } from '../types';

const STORAGE_KEY = 'price_pro_products';

export const storageService = {
  saveProducts: (products: Product[]): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  },
  
  getProducts: (): Product[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  importData: (jsonData: string): Product[] => {
    try {
      const products = JSON.parse(jsonData);
      if (Array.isArray(products)) {
        localStorage.setItem(STORAGE_KEY, jsonData);
        return products;
      }
      throw new Error('Invalid data format');
    } catch (e) {
      console.error('Import failed', e);
      return [];
    }
  },

  clearAll: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
