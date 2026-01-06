
export enum PricingType {
  WHOLESALE = 'wholesale',
  MARKET = 'market',
  OURS = 'ours'
}

export interface Pricing {
  level1: number; // Formerly carton
  level2: number; // Formerly pack
  level3: number; // Formerly unit
}

export interface UnitNames {
  level1: string;
  level2: string;
  level3: string;
}

export interface Product {
  id: string;
  name: string;
  unitNames: UnitNames;
  qtyL2InL1: number; // Number of L2 in L1
  qtyL3InL1: number; // Number of L3 in L1
  wholesale: Pricing;
  market: Pricing;
  ours: Pricing;
  createdAt: number;
}

export interface AIInsight {
  analysis: string;
  suggestions: string[];
}
