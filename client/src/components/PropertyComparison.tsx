import { Property } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

interface PropertyComparisonProps {
  properties: Property[];
}

export default function PropertyComparison({ properties }: PropertyComparisonProps) {
  const formatPrice = (price: number) => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(1)}Cr`;
    }
    return `₹${price}L`;
  };

  const getReraStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-100 text-green-800 text-xs">Verified</Badge>;
      case "pending":
        return <Badge className="bg-amber-100 text-amber-800 text-xs">Pending</Badge>;
      default:
        return <Badge className="bg-red-100 text-red-800 text-xs">Not Registered</Badge>;
    }
  };

  // Show top 3 properties for comparison
  const comparisonProperties = properties.slice(0, 3);

  if (comparisonProperties.length === 0) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Property Comparison
            <Button size="sm" data-testid="button-add-comparison-property">
              <Plus className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No properties available for comparison. Search for properties to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Property Comparison
          <Button size="sm" data-testid="button-add-comparison-property">
            <Plus className="mr-2 h-4 w-4" />
            Add Property
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="table-property-comparison">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Property</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Price</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ROI</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">AI Score</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">RERA Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Location Score</th>
              </tr>
            </thead>
            <tbody>
              {comparisonProperties.map((property, index) => (
                <tr key={property.id} className="border-b border-border hover:bg-muted/50" data-testid={`row-comparison-${property.id}`}>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={property.imageUrl || "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=100&h=100"} 
                        alt={property.title}
                        className="w-12 h-12 rounded-lg object-cover"
                        data-testid={`img-comparison-${property.id}`}
                      />
                      <div>
                        <p className="font-medium text-foreground" data-testid={`text-comparison-title-${property.id}`}>
                          {property.title}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-comparison-location-${property.id}`}>
                          {property.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-medium text-foreground" data-testid={`text-comparison-price-${property.id}`}>
                    {formatPrice(property.price)}
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-green-600 font-medium" data-testid={`text-comparison-roi-${property.id}`}>
                      {property.roiProjection ? `${property.roiProjection.toFixed(1)}%` : "N/A"}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-foreground font-medium" data-testid={`text-comparison-ai-score-${property.id}`}>
                        {property.aiScore || 0}
                      </span>
                      <div className="w-16 bg-secondary rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${property.aiScore || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4" data-testid={`status-comparison-rera-${property.id}`}>
                    {getReraStatusBadge(property.reraStatus)}
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-foreground font-medium" data-testid={`text-comparison-location-score-${property.id}`}>
                      {property.locationScore ? property.locationScore.toFixed(1) : "N/A"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
