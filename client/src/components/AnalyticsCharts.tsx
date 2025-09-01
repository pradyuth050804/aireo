import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MarketTrend, ROIDistribution } from "@/lib/types";
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

interface AnalyticsChartsProps {
  city: string;
  showDetailed?: boolean;
}

export default function AnalyticsCharts({ city, showDetailed = false }: AnalyticsChartsProps) {
  const [timeframe, setTimeframe] = useState("6months");

  const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Fetch market trends
  const { data: marketTrends = [] } = useQuery({
    queryKey: ["/api/analytics/market-trends", city],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/market-trends?city=${city}`);
      if (!response.ok) throw new Error('Failed to fetch market trends');
      return response.json() as Promise<MarketTrend[]>;
    }
  });

  // Fetch ROI distribution
  const { data: roiDistribution = [] } = useQuery({
    queryKey: ["/api/analytics/roi-distribution"],
    queryFn: async () => {
      const response = await fetch("/api/analytics/roi-distribution");
      if (!response.ok) throw new Error('Failed to fetch ROI distribution');
      return response.json() as Promise<ROIDistribution[]>;
    }
  });

  // Data for location chart
  const locationData = [
    { name: 'Whitefield', value: 35 },
    { name: 'Electronic City', value: 25 },
    { name: 'Sarjapur', value: 18 },
    { name: 'HSR Layout', value: 12 },
    { name: 'Koramangala', value: 10 }
  ];

  // Data for ROI performance chart
  const roiPerformanceData = [
    { quarter: 'Q1', roi: 15.2 },
    { quarter: 'Q2', roi: 16.8 },
    { quarter: 'Q3', roi: 18.1 },
    { quarter: 'Q4', roi: 19.5 },
    { quarter: 'Q1\'25', roi: 20.2 },
    { quarter: 'Q2\'25', roi: 22.1 }
  ];

  return (
    <div className="space-y-6">
      {/* Market Trends Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold">Market Trends</CardTitle>
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-40" data-testid="select-timeframe">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last 1 Year</SelectItem>
              <SelectItem value="2years">Last 2 Years</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]" data-testid="chart-market-trends">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={marketTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`₹${value}L`, 'Avg Price']} />
                <Line 
                  type="monotone" 
                  dataKey="avgPrice" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* ROI Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">ROI Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {roiDistribution.map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{item.range}</span>
                <div className="flex-1 mx-3 bg-secondary rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
                <span className="text-xs text-muted-foreground" data-testid={`text-roi-percentage-${index}`}>
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Investment Hotspots */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Investment Hotspots</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]" data-testid="chart-location-hotspots">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={locationData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {locationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* ROI Performance Chart (detailed view only) */}
      {showDetailed && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">ROI Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" data-testid="chart-roi-performance">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roiPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}%`, 'ROI']} />
                  <Bar dataKey="roi" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center">
            <i className="fas fa-lightbulb text-amber-500 mr-2"></i>
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Card className="p-4 bg-blue-50 border border-blue-200">
              <CardContent className="p-0">
                <p className="text-sm font-medium text-blue-900">Market Timing</p>
                <p className="text-xs text-blue-700 mt-1" data-testid="text-market-timing">
                  Consider investing in Whitefield within next 2 months for optimal pricing.
                </p>
              </CardContent>
            </Card>
            <Card className="p-4 bg-green-50 border border-green-200">
              <CardContent className="p-0">
                <p className="text-sm font-medium text-green-900">Portfolio Balance</p>
                <p className="text-xs text-green-700 mt-1" data-testid="text-portfolio-balance">
                  Add more 2BHK properties to diversify rental income streams.
                </p>
              </CardContent>
            </Card>
            <Card className="p-4 bg-purple-50 border border-purple-200">
              <CardContent className="p-0">
                <p className="text-sm font-medium text-purple-900">Negotiation Insight</p>
                <p className="text-xs text-purple-700 mt-1" data-testid="text-negotiation-insight">
                  Properties in this area typically negotiate 8-12% below asking price.
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center">
            <i className="fas fa-shield-check text-green-500 mr-2"></i>
            Compliance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">RERA Registered</span>
              <span className="text-sm font-medium text-green-600" data-testid="text-rera-percentage">94.7%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Legal Clearance</span>
              <span className="text-sm font-medium text-green-600" data-testid="text-legal-percentage">89.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Bank Approved</span>
              <span className="text-sm font-medium text-green-600" data-testid="text-bank-percentage">92.1%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}