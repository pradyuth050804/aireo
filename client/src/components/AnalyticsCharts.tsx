import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MarketTrend, ROIDistribution } from "@/lib/types";
import { useState, useEffect, useRef } from "react";

interface AnalyticsChartsProps {
  city: string;
  showDetailed?: boolean;
}

export default function AnalyticsCharts({ city, showDetailed = false }: AnalyticsChartsProps) {
  const [timeframe, setTimeframe] = useState("6months");
  const marketChartRef = useRef<HTMLCanvasElement>(null);
  const roiChartRef = useRef<HTMLCanvasElement>(null);
  const locationChartRef = useRef<HTMLCanvasElement>(null);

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

  // Initialize charts when data is available
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).Chart && marketTrends.length > 0) {
      initializeCharts();
    }
  }, [marketTrends, roiDistribution]);

  const initializeCharts = () => {
    // Market Trends Chart
    if (marketChartRef.current) {
      const ctx = marketChartRef.current.getContext('2d');
      if (ctx) {
        new (window as any).Chart(ctx, {
          type: 'line',
          data: {
            labels: marketTrends.map(t => t.month),
            datasets: [{
              label: 'Average Property Price (₹L)',
              data: marketTrends.map(t => t.avgPrice),
              borderColor: 'hsl(221.2 83.2% 53.3%)',
              backgroundColor: 'hsl(221.2 83.2% 53.3% / 0.1)',
              tension: 0.4,
              fill: true
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false
              }
            },
            scales: {
              y: {
                beginAtZero: false,
                grid: {
                  color: 'hsl(214.3 31.8% 91.4%)'
                }
              },
              x: {
                grid: {
                  display: false
                }
              }
            }
          }
        });
      }
    }

    // ROI Chart (if detailed view)
    if (showDetailed && roiChartRef.current) {
      const ctx = roiChartRef.current.getContext('2d');
      if (ctx) {
        new (window as any).Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2'],
            datasets: [{
              label: 'ROI %',
              data: [15.2, 16.8, 18.1, 19.5, 20.2, 22.1],
              backgroundColor: 'hsl(173 58% 39%)',
              borderRadius: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false
              }
            }
          }
        });
      }
    }

    // Location Chart
    if (locationChartRef.current) {
      const ctx = locationChartRef.current.getContext('2d');
      if (ctx) {
        new (window as any).Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Whitefield', 'Electronic City', 'Sarjapur', 'HSR Layout', 'Koramangala'],
            datasets: [{
              data: [35, 25, 18, 12, 10],
              backgroundColor: [
                'hsl(221.2 83.2% 53.3%)',
                'hsl(173 58% 39%)',
                'hsl(43 74% 66%)',
                'hsl(27 87% 67%)',
                'hsl(197 37% 24%)'
              ]
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom'
              }
            }
          }
        });
      }
    }
  };

  // Load Chart.js dynamically
  useEffect(() => {
    if (typeof window !== 'undefined' && !(window as any).Chart) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      script.onload = () => {
        if (marketTrends.length > 0) {
          setTimeout(initializeCharts, 100);
        }
      };
      document.head.appendChild(script);
    }
  }, []);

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
          <div className="h-[300px] relative">
            <canvas ref={marketChartRef} className="w-full h-full" data-testid="chart-market-trends"></canvas>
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
          <div className="h-[300px] relative">
            <canvas ref={locationChartRef} className="w-full h-full" data-testid="chart-location-hotspots"></canvas>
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
            <div className="h-[300px] relative">
              <canvas ref={roiChartRef} className="w-full h-full" data-testid="chart-roi-performance"></canvas>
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
