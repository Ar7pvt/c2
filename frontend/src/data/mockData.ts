import { MarketProject } from '../types';

export const marketProjects: MarketProject[] = [
  {
    id: 'p1',
    name: 'Amazon Reforestation Grid',
    category: 'Reforestation',
    verified: true,
    creditsAvailable: 12400,
    pricePerCredit: 18.75,
    co2Reduction: 85000,
    location: 'Brazil',
    esgScore: 92
  },
  {
    id: 'p2',
    name: 'Nordic Wind Cluster',
    category: 'Renewable Energy',
    verified: true,
    creditsAvailable: 8900,
    pricePerCredit: 24.2,
    co2Reduction: 64000,
    location: 'Sweden',
    esgScore: 89
  },
  {
    id: 'p3',
    name: 'BioWaste Circular Plant',
    category: 'Waste Management',
    verified: false,
    creditsAvailable: 5300,
    pricePerCredit: 13.6,
    co2Reduction: 29000,
    location: 'India',
    esgScore: 81
  }
];
