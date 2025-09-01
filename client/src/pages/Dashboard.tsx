import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SummaryCards from "@/components/SummaryCards";
import SearchFilters from "@/components/SearchFilters";
import PropertyCard from "@/components/PropertyCard";
import PropertyModal from "@/components/PropertyModal";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import PropertyComparison from "@/components/PropertyComparison";
import InvestmentCalculator from "@/components/InvestmentCalculator";
import { Property } from "@shared/schema";
import { SearchFilters as SearchFiltersType, PropertyWithAnalysis } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Calculator, BarChart3, Search, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [searchFilters, setSearchFilters] = useState<SearchFiltersType>({
    city: "Bangalore",
    sortBy: "aiScore",
    limit: 10
  });
  const [selectedProperty, setSelectedProperty] = useState<PropertyWithAnalysis | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch properties
  const { data: properties = [], isLoading: propertiesLoading, refetch, error: propertiesError } = useQuery({
    queryKey: ["/api/properties", searchFilters],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        Object.entries(searchFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              params.set(key, value.join(','));
            } else {
              params.set(key, value.toString());
            }
          }
        });
        
        const response = await fetch(`/api/properties?${params}`);
        if (!response.ok) throw new Error('Failed to fetch properties');
        return response.json() as Promise<Property[]>;
      } catch (error) {
        console.error("Error fetching properties:", error);
        throw error;
      }
    },
    retry: 2,
    staleTime: 30000 // 30 seconds
  });

  // Fetch user portfolio
  const { data: portfolio } = useQuery({
    queryKey: ["/api/portfolio", "user-1"],
    queryFn: async () => {
      const response = await fetch("/api/portfolio/user-1");
      if (!response.ok) throw new Error('Failed to fetch portfolio');
      return response.json();
    }
  });

  // Fetch market insights
  const { data: marketInsights } = useQuery({
    queryKey: ["/api/ai/market-insights"],
    queryFn: async () => {
      const response = await fetch(`/api/ai/market-insights?city=${searchFilters.city || 'Bangalore'}`);
      if (!response.ok) throw new Error('Failed to fetch market insights');
      return response.json();
    }
  });

  // Live property search with AI analysis
  const liveSearchMutation = useMutation({
    mutationFn: async (searchParams: { location: string; budget: number; propertyType?: string }) => {
      const response = await fetch("/api/properties/live-search", {
        method: "POST",
        body: JSON.stringify(searchParams),
        headers: { "Content-Type": "application/json" }
      });
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      console.log(`Live search found ${data.properties?.length || 0} properties`);
      toast({
        title: "🎉 Live Search Complete!",
        description: `Found ${data.properties?.length || 0} fresh properties from NoBroker with AI analysis`,
      });
      // Refresh properties list
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error) => {
      console.error("Live search failed:", error);
      toast({
        title: "Search Notice",
        description: "NoBroker search unavailable - showing existing properties with AI analysis",
        variant: "destructive"
      });
    }
  });

  const handleLiveSearch = () => {
    liveSearchMutation.mutate({
      location: searchFilters.city || "Bangalore",
      budget: searchFilters.maxBudget || 200,
      propertyType: searchFilters.propertyTypes?.[0]
    });
  };

  const handlePropertyClick = async (property: Property) => {
    try {
      const response = await fetch(`/api/properties/${property.id}`);
      if (response.ok) {
        const propertyWithAnalysis = await response.json();
        setSelectedProperty(propertyWithAnalysis);
        setIsModalOpen(true);
      } else {
        toast({
          title: "Error",
          description: "Failed to load property details",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Failed to fetch property details:", error);
      toast({
        title: "Error",
        description: "Failed to load property details",
        variant: "destructive"
      });
    }
  };

  const handleSearchProperties = async () => {
    try {
      await refetch();
      toast({
        title: "Search Complete",
        description: "Property list refreshed"
      });
    } catch (error) {
      console.error("Search failed:", error);
      toast({
        title: "Search Error",
        description: "Failed to refresh properties",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <BarChart3 className="text-primary-foreground text-sm" />
                </div>
                <h1 className="text-xl font-bold text-foreground">AI-REO</h1>
              </div>
              <nav className="hidden md:flex space-x-6">
                <a href="#" className="text-primary font-medium" data-testid="nav-dashboard">Dashboard</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-properties">Properties</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-analytics">Analytics</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-portfolio">Portfolio</a>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <i className="fas fa-bell"></i>
              </Button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-sm text-secondary-foreground"></i>
                </div>
                <span className="text-sm font-medium text-foreground" data-testid="text-username">John Investor</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <SearchFilters 
          filters={searchFilters}
          onFiltersChange={setSearchFilters}
          onSearch={handleSearchProperties}
        />

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Summary Cards */}
          <SummaryCards portfolio={portfolio} />

          {/* AI Insights Banner */}
          {marketInsights && (
            <Card className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 mb-8 text-white">
              <CardContent className="p-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-2 flex items-center">
                      <span className="mr-2">🤖</span>
                      AI Investment Insights
                    </h3>
                    <p className="text-purple-100" data-testid="text-market-insight">
                      {marketInsights.marketInsight || "Analyzing current market conditions..."}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white" data-testid="button-view-insights">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Simple Property Finder */}
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 mb-8 text-white shadow-xl">
            <CardContent className="p-0">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">🏠 Find Your Perfect Property</h2>
                <p className="text-blue-100">Tell us your area and budget - we'll find properties with clear ROI</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-blue-100 mb-2">Area in Bangalore</label>
                  <select 
                    className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70 focus:ring-2 focus:ring-white/50"
                    value={searchFilters.area || ""}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, area: e.target.value }))}
                    data-testid="select-area"
                  >
                    <option value="">Select Area</option>
                    <option value="Whitefield">Whitefield</option>
                    <option value="Electronic City">Electronic City</option>
                    <option value="Koramangala">Koramangala</option>
                    <option value="Indiranagar">Indiranagar</option>
                    <option value="Bellandur">Bellandur</option>
                    <option value="HSR Layout">HSR Layout</option>
                    <option value="BTM Layout">BTM Layout</option>
                    <option value="Marathahalli">Marathahalli</option>
                    <option value="Sarjapur Road">Sarjapur Road</option>
                    <option value="Outer Ring Road">Outer Ring Road</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-blue-100 mb-2">Your Budget (₹ Lakhs)</label>
                  <input 
                    type="number"
                    placeholder="e.g. 50"
                    className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70 focus:ring-2 focus:ring-white/50"
                    value={searchFilters.maxBudget || ""}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, maxBudget: parseInt(e.target.value) || undefined }))}
                    data-testid="input-budget"
                  />
                </div>
                
                <Button 
                  onClick={() => {
                    if (!searchFilters.area || !searchFilters.maxBudget) {
                      toast({
                        title: "Please fill all fields",
                        description: "We need both area and budget to find the best properties for you",
                        variant: "destructive"
                      });
                      return;
                    }
                    liveSearchMutation.mutate({
                      location: `${searchFilters.area}, Bangalore`,
                      budget: searchFilters.maxBudget,
                      propertyType: "apartment"
                    });
                  }}
                  disabled={liveSearchMutation.isPending}
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 font-bold py-3 h-auto"
                  data-testid="button-find-properties"
                >
                  {liveSearchMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                      Finding Properties...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Find Properties
                    </>
                  )}
                </Button>
              </div>
              
              {liveSearchMutation.isSuccess && (
                <div className="mt-4 p-3 bg-green-500/20 border border-green-400/30 rounded-lg">
                  <p className="text-green-100 text-center">
                    ✅ Found {liveSearchMutation.data?.properties?.length || 0} properties in {searchFilters.area} within your budget!
                  </p>
                </div>
              )}
              
              {liveSearchMutation.isError && (
                <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-400/30 rounded-lg">
                  <p className="text-yellow-100 text-center">
                    ⚠️ Live search unavailable - showing similar properties in your area
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Property Results and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Property Listings */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">Top Investment Opportunities</h2>
                <div className="flex items-center space-x-2">
                  <select 
                    className="px-3 py-2 bg-card border border-border rounded-md text-sm"
                    value={searchFilters.sortBy}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
                    data-testid="select-sort-properties"
                  >
                    <option value="aiScore">Sort by AI Score</option>
                    <option value="roiProjection">Sort by ROI</option>
                    <option value="price">Sort by Price</option>
                  </select>
                  <Button variant="outline" size="sm" data-testid="button-grid-view">
                    <i className="fas fa-th-large text-sm"></i>
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-list-view">
                    <i className="fas fa-list text-sm"></i>
                  </Button>
                </div>
              </div>

              <div className="space-y-6">
                {propertiesLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                        <div className="flex space-x-4">
                          <div className="w-80 h-60 bg-muted rounded-lg"></div>
                          <div className="flex-1 space-y-4">
                            <div className="h-6 bg-muted rounded w-3/4"></div>
                            <div className="h-4 bg-muted rounded w-1/2"></div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="h-8 bg-muted rounded"></div>
                              <div className="h-8 bg-muted rounded"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : properties.length === 0 ? (
                  <Card className="p-8 text-center">
                    <CardContent className="p-0">
                      <h3 className="text-lg font-medium text-foreground mb-2">No Properties Found</h3>
                      <p className="text-muted-foreground mb-4">Try adjusting your search criteria or search for properties in a different location.</p>
                      <Button onClick={handleSearchProperties} data-testid="button-search-properties">
                        Search Properties
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  properties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onClick={() => handlePropertyClick(property)}
                    />
                  ))
                )}
              </div>

              {/* Load More Button */}
              {properties.length > 0 && (
                <div className="mt-8 text-center">
                  <Button 
                    variant="secondary"
                    onClick={() => setSearchFilters(prev => ({ ...prev, offset: (prev.offset || 0) + 10 }))}
                    data-testid="button-load-more"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Load More Properties
                  </Button>
                </div>
              )}
            </div>

            {/* Analytics Sidebar */}
            <AnalyticsCharts city={searchFilters.city || "Bangalore"} />
          </div>

          {/* Analytics Dashboard Section */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-foreground mb-8">Investment Analytics</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <AnalyticsCharts city={searchFilters.city || "Bangalore"} showDetailed />
            </div>

            {/* Property Comparison Tool */}
            <PropertyComparison properties={properties} />

            {/* Investment Calculator */}
            <InvestmentCalculator />
          </div>
        </main>
      </div>

      {/* Property Detail Modal */}
      <PropertyModal
        property={selectedProperty}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
