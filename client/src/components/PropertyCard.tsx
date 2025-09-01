import { Property } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Bed, Ruler, Building } from "lucide-react";

interface PropertyCardProps {
  property: Property;
  onClick: () => void;
}

export default function PropertyCard({ property, onClick }: PropertyCardProps) {
  const formatPrice = (price: number) => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(1)}Cr`;
    }
    return `₹${price}L`;
  };

  const getROIColor = (roi?: number | null) => {
    if (!roi) return "text-muted-foreground";
    if (roi >= 20) return "text-green-600";
    if (roi >= 15) return "text-green-500";
    return "text-yellow-600";
  };

  const getReraStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "bg-green-100 text-green-800";
      case "pending": return "bg-amber-100 text-amber-800";
      default: return "bg-red-100 text-red-800";
    }
  };

  const getReraStatusText = (status: string) => {
    switch (status) {
      case "verified": return "RERA Verified";
      case "pending": return "RERA Pending";
      default: return "Not Registered";
    }
  };

  return (
    <Card 
      className="rounded-xl border border-border overflow-hidden property-card shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
      onClick={onClick}
      data-testid={`card-property-${property.id}`}
    >
      <div className="flex">
        <div className="w-80 h-60 relative">
          <img 
            src={property.imageUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
            alt={property.title}
            className="w-full h-full object-cover"
            data-testid={`img-property-${property.id}`}
          />
          <div className="absolute top-3 left-3">
            <Badge className="ai-badge text-white px-3 py-1 rounded-full text-xs font-medium">
              <i className="fas fa-robot mr-1"></i>AI Score: {property.aiScore || 0}
            </Badge>
          </div>
          <div className="absolute top-3 right-3">
            <Badge className={`${getReraStatusColor(property.reraStatus)} px-3 py-1 rounded-full text-xs font-medium`}>
              <i className="fas fa-shield-check mr-1"></i>{getReraStatusText(property.reraStatus)}
            </Badge>
          </div>
        </div>
        
        <div className="flex-1 p-6">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-lg font-semibold text-foreground" data-testid={`text-property-title-${property.id}`}>
                {property.title}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`text-property-location-${property.id}`}>
                {property.location}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              data-testid={`button-favorite-${property.id}`}
            >
              <Heart className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="text-xl font-bold text-foreground" data-testid={`text-property-price-${property.id}`}>
                {formatPrice(property.price)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Expected ROI</p>
              <p className={`text-xl font-bold ${getROIColor(property.roiProjection)}`} data-testid={`text-property-roi-${property.id}`}>
                {property.roiProjection ? `${property.roiProjection.toFixed(1)}%` : "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 mb-4 text-sm text-muted-foreground">
            <span data-testid={`text-property-bedrooms-${property.id}`}>
              <Bed className="inline mr-1 h-4 w-4" />{property.bedrooms} BHK
            </span>
            <span data-testid={`text-property-area-${property.id}`}>
              <Ruler className="inline mr-1 h-4 w-4" />{property.area.toLocaleString()} sq ft
            </span>
            <span data-testid={`text-property-floor-${property.id}`}>
              <Building className="inline mr-1 h-4 w-4" />{property.floor}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge className="roi-indicator text-white px-3 py-1 rounded-full text-xs font-medium">
                {property.roiProjection && property.roiProjection >= 20 ? "High ROI" : 
                 property.roiProjection && property.roiProjection >= 15 ? "Good ROI" : "Moderate ROI"}
              </Badge>
              {property.amenities?.includes("IT Hub Proximity") && (
                <Badge variant="secondary" className="text-xs">IT Hub Proximity</Badge>
              )}
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  // Handle compare
                }}
                data-testid={`button-compare-${property.id}`}
              >
                Compare
              </Button>
              <Button 
                size="sm"
                data-testid={`button-view-details-${property.id}`}
              >
                View Details
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
