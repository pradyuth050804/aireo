import { Property, AiAnalysis, InvestmentCriteria, UserPortfolio } from "@shared/schema";

export interface PropertyWithAnalysis {
  property: Property;
  aiAnalyses?: AiAnalysis[];
  roiAnalysis?: ROICalculation;
}

export interface ROICalculation {
  propertyValue: number;
  downPayment: number;
  loanAmount: number;
  monthlyEMI: number;
  totalInterest: number;
  expectedRental: number;
  netCashFlow: number;
  roiPercentage: number;
  paybackPeriod: number;
  projections: {
    year: number;
    propertyValue: number;
    totalInvestment: number;
    rentalIncome: number;
    netGain: number;
  }[];
}

export interface MarketTrend {
  month: string;
  avgPrice: number;
}

export interface ROIDistribution {
  range: string;
  percentage: number;
}

export interface SearchFilters {
  city?: string;
  area?: string;
  minBudget?: number;
  maxBudget?: number;
  propertyTypes?: string[];
  sortBy?: 'aiScore' | 'roiProjection' | 'price';
  limit?: number;
  offset?: number;
}

export interface InvestmentGoal {
  id: string;
  label: string;
  checked: boolean;
}

export interface PropertyComparison {
  properties: Property[];
  metrics: string[];
}
