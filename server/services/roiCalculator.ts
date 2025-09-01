import { Property } from "@shared/schema";

export interface ROICalculation {
  propertyValue: number;
  downPayment: number;
  loanAmount: number;
  monthlyEMI: number;
  totalInterest: number;
  expectedRental: number;
  netCashFlow: number;
  roiPercentage: number;
  paybackPeriod: number; // in years
  projections: {
    year: number;
    propertyValue: number;
    totalInvestment: number;
    rentalIncome: number;
    netGain: number;
  }[];
}

export class ROICalculatorService {
  
  // Calculate comprehensive ROI analysis
  calculateROI(property: Property, inputs: {
    downPaymentPercentage?: number;
    loanTenure?: number; // in years
    interestRate?: number; // annual percentage
    appreciationRate?: number; // annual percentage
    rentalYieldRate?: number; // annual percentage
    projectionYears?: number;
  } = {}): ROICalculation {
    
    const {
      downPaymentPercentage = 20,
      loanTenure = 20,
      interestRate = 8.5,
      appreciationRate = 8, // Default property appreciation
      rentalYieldRate = 3.5, // Default rental yield
      projectionYears = 10
    } = inputs;

    const propertyValue = property.price; // in lakhs
    const downPayment = (propertyValue * downPaymentPercentage) / 100;
    const loanAmount = propertyValue - downPayment;

    // Calculate EMI using formula: P[r(1+r)^n]/[(1+r)^n-1]
    const monthlyRate = interestRate / 12 / 100;
    const numPayments = loanTenure * 12;
    const monthlyEMI = monthlyRate > 0 
      ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
        (Math.pow(1 + monthlyRate, numPayments) - 1)
      : loanAmount / numPayments;

    const totalInterest = (monthlyEMI * numPayments) - loanAmount;
    
    // Calculate expected rental
    const expectedRental = (propertyValue * rentalYieldRate) / 100 / 12; // Monthly rental
    const netCashFlow = expectedRental - monthlyEMI;

    // Calculate ROI percentage (annualized)
    const annualRentalIncome = expectedRental * 12;
    const totalInvestment = downPayment;
    const roiPercentage = (annualRentalIncome / totalInvestment) * 100;

    // Calculate payback period
    const paybackPeriod = totalInvestment / Math.max(annualRentalIncome, 1);

    // Generate projections
    const projections = [];
    for (let year = 1; year <= projectionYears; year++) {
      const appreciatedValue = propertyValue * Math.pow(1 + appreciationRate/100, year);
      const cumulativeRental = annualRentalIncome * year;
      const totalInvestmentYear = downPayment + (monthlyEMI * 12 * Math.min(year, loanTenure));
      const netGain = appreciatedValue + cumulativeRental - totalInvestmentYear;

      projections.push({
        year,
        propertyValue: Math.round(appreciatedValue),
        totalInvestment: Math.round(totalInvestmentYear),
        rentalIncome: Math.round(cumulativeRental),
        netGain: Math.round(netGain)
      });
    }

    return {
      propertyValue,
      downPayment: Math.round(downPayment),
      loanAmount: Math.round(loanAmount),
      monthlyEMI: Math.round(monthlyEMI),
      totalInterest: Math.round(totalInterest),
      expectedRental: Math.round(expectedRental),
      netCashFlow: Math.round(netCashFlow),
      roiPercentage: Math.round(roiPercentage * 100) / 100,
      paybackPeriod: Math.round(paybackPeriod * 100) / 100,
      projections
    };
  }

  // Calculate market comparison ROI
  calculateMarketComparison(properties: Property[]): {
    property: Property;
    roi: number;
    ranking: number;
  }[] {
    const roiData = properties.map(property => ({
      property,
      roi: this.calculateROI(property).roiPercentage
    }));

    // Sort by ROI and add ranking
    roiData.sort((a, b) => b.roi - a.roi);
    
    return roiData.map((item, index) => ({
      ...item,
      ranking: index + 1
    }));
  }

  // Calculate portfolio metrics
  calculatePortfolioMetrics(properties: Property[]): {
    totalInvestment: number;
    totalProperties: number;
    averageROI: number;
    monthlyRental: number;
    projectedGrowth: number;
  } {
    if (properties.length === 0) {
      return {
        totalInvestment: 0,
        totalProperties: 0,
        averageROI: 0,
        monthlyRental: 0,
        projectedGrowth: 0
      };
    }

    const calculations = properties.map(p => this.calculateROI(p));
    
    const totalInvestment = calculations.reduce((sum, calc) => sum + calc.downPayment, 0);
    const averageROI = calculations.reduce((sum, calc) => sum + calc.roiPercentage, 0) / calculations.length;
    const monthlyRental = calculations.reduce((sum, calc) => sum + calc.expectedRental, 0);
    
    // Calculate projected growth (simplified)
    const projectedGrowth = averageROI * 0.6; // Conservative projection

    return {
      totalInvestment: Math.round(totalInvestment),
      totalProperties: properties.length,
      averageROI: Math.round(averageROI * 100) / 100,
      monthlyRental: Math.round(monthlyRental),
      projectedGrowth: Math.round(projectedGrowth * 100) / 100
    };
  }
}

export const roiCalculator = new ROICalculatorService();
