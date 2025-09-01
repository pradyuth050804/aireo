import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator } from "lucide-react";
import { ROICalculation } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function InvestmentCalculator() {
  const { toast } = useToast();
  const [inputs, setInputs] = useState({
    propertyValue: "12000000", // 1.2Cr in rupees
    downPaymentPercentage: "20",
    loanTenure: "20",
    interestRate: "8.5",
    appreciationRate: "8",
    rentalYieldRate: "3.5"
  });

  const [roiResult, setRoiResult] = useState<ROICalculation | null>(null);

  const calculateROI = useMutation({
    mutationFn: async (calculationInputs: any) => {
      // Create a mock property for calculation
      const mockProperty = {
        id: "calculator",
        price: Math.round(parseFloat(calculationInputs.propertyValue) / 100000), // Convert to lakhs
        area: 1200,
        bedrooms: 2,
        bathrooms: 2,
        title: "Investment Calculator",
        location: "Calculator",
        city: "Calculator",
        propertyType: "apartment",
        floor: "5th Floor",
        reraStatus: "verified"
      };

      const response = await fetch(`/api/properties/calculator/roi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          downPaymentPercentage: parseFloat(calculationInputs.downPaymentPercentage),
          loanTenure: parseFloat(calculationInputs.loanTenure),
          interestRate: parseFloat(calculationInputs.interestRate),
          appreciationRate: parseFloat(calculationInputs.appreciationRate),
          rentalYieldRate: parseFloat(calculationInputs.rentalYieldRate)
        })
      });

      if (!response.ok) {
        // If API fails, calculate locally
        const propertyValue = parseFloat(calculationInputs.propertyValue) / 100000; // Convert to lakhs
        const downPaymentPercentage = parseFloat(calculationInputs.downPaymentPercentage);
        const loanTenure = parseFloat(calculationInputs.loanTenure);
        const interestRate = parseFloat(calculationInputs.interestRate);
        const rentalYieldRate = parseFloat(calculationInputs.rentalYieldRate);

        const downPayment = (propertyValue * downPaymentPercentage) / 100;
        const loanAmount = propertyValue - downPayment;
        
        const monthlyRate = interestRate / 12 / 100;
        const numPayments = loanTenure * 12;
        const monthlyEMI = monthlyRate > 0 
          ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
            (Math.pow(1 + monthlyRate, numPayments) - 1)
          : loanAmount / numPayments;

        const totalInterest = (monthlyEMI * numPayments) - loanAmount;
        const expectedRental = (propertyValue * rentalYieldRate) / 100 / 12;
        const netCashFlow = expectedRental - monthlyEMI;

        return {
          propertyValue,
          downPayment: Math.round(downPayment),
          loanAmount: Math.round(loanAmount),
          monthlyEMI: Math.round(monthlyEMI),
          totalInterest: Math.round(totalInterest),
          expectedRental: Math.round(expectedRental),
          netCashFlow: Math.round(netCashFlow),
          roiPercentage: Math.round(((expectedRental * 12) / downPayment) * 100 * 100) / 100,
          paybackPeriod: Math.round((downPayment / Math.max(expectedRental * 12, 1)) * 100) / 100,
          projections: []
        };
      }

      return response.json();
    },
    onSuccess: (data) => {
      setRoiResult(data);
      toast({
        title: "ROI Calculated",
        description: "Investment analysis completed successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Calculation Failed",
        description: "Unable to calculate ROI. Please check your inputs.",
        variant: "destructive",
      });
    }
  });

  const handleCalculate = () => {
    // Validate inputs
    const numericInputs = Object.values(inputs);
    const hasEmptyInputs = numericInputs.some(value => !value || isNaN(parseFloat(value)));
    
    if (hasEmptyInputs) {
      toast({
        title: "Invalid Input",
        description: "Please fill in all fields with valid numbers.",
        variant: "destructive",
      });
      return;
    }

    calculateROI.mutate(inputs);
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const formatLakhsCurrency = (amount: number) => {
    if (amount >= 100) {
      return `₹${(amount / 100).toFixed(2)}Cr`;
    }
    return `₹${amount.toFixed(0)}L`;
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Calculator className="text-blue-500 mr-2 h-5 w-5" />
          Investment Calculator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <Label htmlFor="propertyValue" className="text-sm font-medium text-foreground mb-2 block">
              Property Value (₹)
            </Label>
            <Input
              id="propertyValue"
              type="text"
              placeholder="₹1,20,00,000"
              value={inputs.propertyValue}
              onChange={(e) => setInputs(prev => ({ ...prev, propertyValue: e.target.value }))}
              data-testid="input-property-value"
            />
          </div>
          <div>
            <Label htmlFor="downPayment" className="text-sm font-medium text-foreground mb-2 block">
              Down Payment (%)
            </Label>
            <Input
              id="downPayment"
              type="text"
              placeholder="20"
              value={inputs.downPaymentPercentage}
              onChange={(e) => setInputs(prev => ({ ...prev, downPaymentPercentage: e.target.value }))}
              data-testid="input-down-payment"
            />
          </div>
          <div>
            <Label htmlFor="loanTenure" className="text-sm font-medium text-foreground mb-2 block">
              Loan Tenure
            </Label>
            <Select
              value={inputs.loanTenure}
              onValueChange={(value) => setInputs(prev => ({ ...prev, loanTenure: value }))}
            >
              <SelectTrigger data-testid="select-loan-tenure">
                <SelectValue placeholder="Select tenure" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 years</SelectItem>
                <SelectItem value="20">20 years</SelectItem>
                <SelectItem value="25">25 years</SelectItem>
                <SelectItem value="30">30 years</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <Label htmlFor="interestRate" className="text-sm font-medium text-foreground mb-2 block">
              Interest Rate (%)
            </Label>
            <Input
              id="interestRate"
              type="text"
              placeholder="8.5"
              value={inputs.interestRate}
              onChange={(e) => setInputs(prev => ({ ...prev, interestRate: e.target.value }))}
              data-testid="input-interest-rate"
            />
          </div>
          <div>
            <Label htmlFor="appreciationRate" className="text-sm font-medium text-foreground mb-2 block">
              Appreciation Rate (%)
            </Label>
            <Input
              id="appreciationRate"
              type="text"
              placeholder="8"
              value={inputs.appreciationRate}
              onChange={(e) => setInputs(prev => ({ ...prev, appreciationRate: e.target.value }))}
              data-testid="input-appreciation-rate"
            />
          </div>
          <div>
            <Label htmlFor="rentalYield" className="text-sm font-medium text-foreground mb-2 block">
              Rental Yield (%)
            </Label>
            <Input
              id="rentalYield"
              type="text"
              placeholder="3.5"
              value={inputs.rentalYieldRate}
              onChange={(e) => setInputs(prev => ({ ...prev, rentalYieldRate: e.target.value }))}
              data-testid="input-rental-yield"
            />
          </div>
        </div>

        <div className="mb-6">
          <Button 
            onClick={handleCalculate}
            disabled={calculateROI.isPending}
            className="w-full md:w-auto"
            data-testid="button-calculate-roi"
          >
            {calculateROI.isPending ? "Calculating..." : "Calculate ROI"}
          </Button>
        </div>
        
        {roiResult && (
          <Card className="p-4 bg-muted">
            <CardContent className="p-0">
              <h4 className="font-semibold text-foreground mb-4">Investment Analysis Results</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted-foreground">Monthly EMI</p>
                  <p className="text-lg font-bold text-foreground" data-testid="text-calculated-emi">
                    {formatCurrency(roiResult.monthlyEMI)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Interest</p>
                  <p className="text-lg font-bold text-foreground" data-testid="text-calculated-interest">
                    {formatLakhsCurrency(roiResult.totalInterest)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Expected Rental</p>
                  <p className="text-lg font-bold text-green-600" data-testid="text-calculated-rental">
                    {formatCurrency(roiResult.expectedRental)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Net Cash Flow</p>
                  <p className={`text-lg font-bold ${roiResult.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-calculated-cashflow">
                    {formatCurrency(roiResult.netCashFlow)}
                  </p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Annual ROI</p>
                    <p className="text-xl font-bold text-primary" data-testid="text-calculated-roi">
                      {roiResult.roiPercentage.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Payback Period</p>
                    <p className="text-xl font-bold text-primary" data-testid="text-calculated-payback">
                      {roiResult.paybackPeriod.toFixed(1)} years
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
