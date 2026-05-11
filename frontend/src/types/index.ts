export type UserRole = 'company' | 'project-owner' | 'admin';

export interface MarketProject {
  id: string;
  name: string;
  category: string;
  verified: boolean;
  creditsAvailable: number;
  pricePerCredit: number;
  co2Reduction: number;
  location: string;
  esgScore: number;
}

export interface DashboardSale {
  id: string;
  createdAt: string;
  credits: number;
  totalAmount: number;
  pricePerCredit?: number;
  buyerName: string;
  buyerEmail?: string;
  projectName: string;
  txHash?: string;
}

export interface DashboardPurchase {
  id: string;
  createdAt: string;
  credits: number;
  totalAmount: number;
  pricePerCredit?: number;
  sellerName: string;
  sellerEmail?: string;
  projectName: string;
  txHash?: string;
}

export interface DashboardSummary {
  role: string;
  metrics: {
    totalEmissions: number;
    creditsOwned: number;
    creditsSold: number;
    revenueFromSales: number;
    spentOnPurchases: number;
    neutralityProgress: number;
    sustainabilityScore: number;
  };
  lineData: { month: string; emissions: number }[];
  salesLineData: { month: string; creditsSold: number }[];
  purchaseLineData: { month: string; creditsBought: number }[];
  barData: { name: string; value: number }[];
  recentSales: DashboardSale[];
  recentPurchases: DashboardPurchase[];
  aiInsight: string;
}
