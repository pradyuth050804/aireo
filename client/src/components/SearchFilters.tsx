import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { SearchFilters as SearchFiltersType, InvestmentGoal } from "@/lib/types";
import { Search } from "lucide-react";

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onFiltersChange: (filters: SearchFiltersType) => void;
  onSearch: () => void;
}

export default function SearchFilters({ filters, onFiltersChange, onSearch }: SearchFiltersProps) {
  const [investmentGoals, setInvestmentGoals] = useState<InvestmentGoal[]>([
    { id: "rental", label: "Rental Income", checked: true },
    { id: "appreciation", label: "Capital Appreciation", checked: false },
    { id: "tax", label: "Tax Benefits", checked: false }
  ]);

  const [scoringWeights, setScoringWeights] = useState({
    location: 40,
    roi: 35,
    compliance: 25
  });

  const handleGoalChange = (goalId: string, checked: boolean) => {
    setInvestmentGoals(prev => 
      prev.map(goal => 
        goal.id === goalId ? { ...goal, checked } : goal
      )
    );
  };

  const handlePropertyTypeToggle = (type: string) => {
    const currentTypes = filters.propertyTypes || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type];
    
    onFiltersChange({ ...filters, propertyTypes: newTypes });
  };

  return (
    <aside className="w-80 bg-card border-r border-border h-screen sticky top-16 overflow-y-auto">
      <div className="p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Investment Criteria</h2>
            
            {/* Budget Range */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">Budget Range</Label>
              <div className="flex space-x-2">
                <Input 
                  type="text" 
                  placeholder="Min (₹)" 
                  value={filters.minBudget || ""}
                  onChange={(e) => onFiltersChange({ ...filters, minBudget: parseInt(e.target.value) || undefined })}
                  data-testid="input-min-budget"
                />
                <Input 
                  type="text" 
                  placeholder="Max (₹)" 
                  value={filters.maxBudget || ""}
                  onChange={(e) => onFiltersChange({ ...filters, maxBudget: parseInt(e.target.value) || undefined })}
                  data-testid="input-max-budget"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">Location</Label>
              <Select 
                value={filters.city || "Bangalore"}
                onValueChange={(value) => onFiltersChange({ ...filters, city: value })}
              >
                <SelectTrigger data-testid="select-city">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bangalore">Bangalore</SelectItem>
                  <SelectItem value="Mumbai">Mumbai</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Pune">Pune</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Property Type */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">Property Type</Label>
              <div className="grid grid-cols-2 gap-2">
                {["1 BHK", "2 BHK", "3 BHK", "4+ BHK"].map((type) => (
                  <Button
                    key={type}
                    variant={filters.propertyTypes?.includes(type) ? "default" : "secondary"}
                    size="sm"
                    onClick={() => handlePropertyTypeToggle(type)}
                    data-testid={`button-property-type-${type.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {/* Investment Goals */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">Investment Goal</Label>
              <div className="space-y-2">
                {investmentGoals.map((goal) => (
                  <div key={goal.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={goal.id}
                      checked={goal.checked}
                      onCheckedChange={(checked) => handleGoalChange(goal.id, checked as boolean)}
                      data-testid={`checkbox-goal-${goal.id}`}
                    />
                    <Label htmlFor={goal.id} className="text-sm">{goal.label}</Label>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Scoring Preferences */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">AI Scoring Weight</Label>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>Location Score</span>
                    <span data-testid="text-location-weight">{scoringWeights.location}%</span>
                  </div>
                  <Slider
                    value={[scoringWeights.location]}
                    onValueChange={([value]) => setScoringWeights(prev => ({ ...prev, location: value }))}
                    max={100}
                    step={5}
                    data-testid="slider-location-weight"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>ROI Potential</span>
                    <span data-testid="text-roi-weight">{scoringWeights.roi}%</span>
                  </div>
                  <Slider
                    value={[scoringWeights.roi]}
                    onValueChange={([value]) => setScoringWeights(prev => ({ ...prev, roi: value }))}
                    max={100}
                    step={5}
                    data-testid="slider-roi-weight"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>RERA Compliance</span>
                    <span data-testid="text-compliance-weight">{scoringWeights.compliance}%</span>
                  </div>
                  <Slider
                    value={[scoringWeights.compliance]}
                    onValueChange={([value]) => setScoringWeights(prev => ({ ...prev, compliance: value }))}
                    max={100}
                    step={5}
                    data-testid="slider-compliance-weight"
                  />
                </div>
              </div>
            </div>

            <Button 
              className="w-full" 
              onClick={onSearch}
              data-testid="button-search-properties"
            >
              <Search className="mr-2 h-4 w-4" />
              Search Properties
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
