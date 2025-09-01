import { Card, CardContent } from "@/components/ui/card";
import { UserPortfolio } from "@shared/schema";
import { Wallet, Building, TrendingUp, Shield } from "lucide-react";

interface SummaryCardsProps {
  portfolio?: UserPortfolio;
}

export default function SummaryCards({ portfolio }: SummaryCardsProps) {
  const formatCurrency = (amount: number) => {
    if (amount >= 100) {
      return `₹${(amount / 100).toFixed(1)}Cr`;
    }
    return `₹${amount}L`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="p-6">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Investment</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-total-investment">
                {portfolio ? formatCurrency(portfolio.totalInvestment || 0) : "₹0"}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Wallet className="text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600">+12.5%</span>
            <span className="text-muted-foreground ml-1">from last month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="p-6">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Properties Analyzed</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-properties-analyzed">
                {portfolio?.totalProperties || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Building className="text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600">+8.2%</span>
            <span className="text-muted-foreground ml-1">this week</span>
          </div>
        </CardContent>
      </Card>

      <Card className="p-6">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Average ROI</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-average-roi">
                {portfolio?.averageRoi ? `${portfolio.averageRoi.toFixed(1)}%` : "0%"}
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-amber-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600">+2.1%</span>
            <span className="text-muted-foreground ml-1">vs market avg</span>
          </div>
        </CardContent>
      </Card>

      <Card className="p-6">
        <CardContent className="p-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">RERA Compliant</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-rera-compliance">94.7%</p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Shield className="text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600">+1.2%</span>
            <span className="text-muted-foreground ml-1">compliance rate</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
