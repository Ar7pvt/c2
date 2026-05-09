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

export interface DashboardSummary {
  role: string;
  metrics: {
    totalEmissions: number;
    creditsOwned: number;
    creditsSold: number;
    neutralityProgress: number;
    sustainabilityScore: number;
  };
  lineData: { month: string; emissions: number }[];
  barData: { name: string; value: number }[];
  aiInsight: string;
}
