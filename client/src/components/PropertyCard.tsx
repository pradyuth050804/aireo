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

  const getROIMessage = (roi?: number | null) => {
    if (!roi) return { text: "ROI calculating...", color: "text-gray-500", bgColor: "bg-gray-100" };
    if (roi >= 20) return { text: "🚀 Excellent Returns", color: "text-green-700", bgColor: "bg-green-100" };
    if (roi >= 15) return { text: "✅ Good Investment", color: "text-green-600", bgColor: "bg-green-50" };
    if (roi >= 10) return { text: "📈 Steady Growth", color: "text-yellow-600", bgColor: "bg-yellow-50" };
    return { text: "⚠️ Conservative Returns", color: "text-orange-600", bgColor: "bg-orange-50" };
  };

  const getSimpleDescription = (roi?: number | null, price?: number) => {
    if (!roi || !price) return "Great location for investment";
    const monthlyReturn = (price * 1000000 * roi) / (100 * 12);
    return `Expected monthly income: ₹${Math.round(monthlyReturn / 1000)}K`;
  };

  const roiInfo = getROIMessage(property.roiProjection);

  return (
    <Card 
      className="rounded-xl border border-border overflow-hidden property-card shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
      onClick={onClick}
      data-testid={`card-property-${property.id}`}
    >
      {/* Simple Layout - Image and Info Side by Side */}
      <div className="flex">
        <div className="w-80 h-48 relative">
          <img 
            src={property.imageUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
            alt={property.title}
            className="w-full h-full object-cover"
            data-testid={`img-property-${property.id}`}
          />
          
          {/* ROI Badge - Most Prominent */}
          <div className="absolute top-3 left-3">
            <div className={`${roiInfo.bgColor} ${roiInfo.color} px-3 py-2 rounded-lg font-bold text-sm shadow-lg`}>
              {property.roiProjection ? `${property.roiProjection.toFixed(1)}% ROI` : "Calculating ROI..."}
            </div>
          </div>
          
          {/* Price Badge */}
          <div className="absolute top-3 right-3">
            <div className="bg-black/80 text-white px-3 py-2 rounded-lg font-bold">
              {formatPrice(property.price)}
            </div>
          </div>
        </div>
        
        {/* Property Details */}
        <div className="flex-1 p-6">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-foreground mb-1" data-testid={`text-property-title-${property.id}`}>
              {property.title}
            </h3>
            <p className="text-muted-foreground" data-testid={`text-property-location-${property.id}`}>
              📍 {property.location}
            </p>
          </div>

          {/* ROI Message - Customer Friendly */}
          <div className={`${roiInfo.bgColor} ${roiInfo.color} p-3 rounded-lg mb-4 font-medium`}>
            {roiInfo.text}
            <div className="text-sm mt-1">
              {getSimpleDescription(property.roiProjection, property.price)}
            </div>
          </div>

          {/* Basic Property Info */}
          <div className="grid grid-cols-3 gap-4 mb-4 text-center">
            <div>
              <div className="text-2xl font-bold text-foreground">{property.bedrooms}</div>
              <div className="text-xs text-muted-foreground">Bedrooms</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{Math.round(property.area / 100) / 10}K</div>
              <div className="text-xs text-muted-foreground">Sq Ft</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{property.aiScore || 0}</div>
              <div className="text-xs text-muted-foreground">AI Score</div>
            </div>
          </div>

          {/* Simple Action */}
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3"
            data-testid={`button-view-details-${property.id}`}
          >
            View Full Details & ROI Breakdown
          </Button>
        </div>
      </div>
    </Card>
  );
}
