import { PropertyWithAnalysis } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Download, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface PropertyModalProps {
  property: PropertyWithAnalysis | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function PropertyModal({ property, isOpen, onClose }: PropertyModalProps) {
  if (!property) return null;

  const formatPrice = (price: number) => {
    if (price >= 100) {
      return `₹${(price / 100).toFixed(1)}Cr`;
    }
    return `₹${price}L`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-property-details">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">
            {property.property?.title || property.title}
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <img 
              src={property.property?.imageUrl || property.imageUrl || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&h=600"} 
              alt={property.property?.title || property.title}
              className="w-full h-80 object-cover rounded-lg"
              data-testid="img-property-detail"
            />
            
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground">AI Analysis Report</h3>
              
              {/* Investment Strengths */}
              {property.aiAnalyses?.find(a => a.analysisType === "explainability")?.analysis?.strengths && (
                <Card className="p-4 bg-blue-50 border border-blue-200">
                  <CardContent className="p-0">
                    <h4 className="font-medium text-blue-900 mb-2">Investment Strengths</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      {property.aiAnalyses.find(a => a.analysisType === "explainability")?.analysis?.strengths?.map((strength, index) => (
                        <li key={index} data-testid={`text-strength-${index}`}>• {strength}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
              
              {/* Considerations */}
              {property.aiAnalyses?.find(a => a.analysisType === "explainability")?.analysis?.considerations && (
                <Card className="p-4 bg-amber-50 border border-amber-200">
                  <CardContent className="p-0">
                    <h4 className="font-medium text-amber-900 mb-2">Considerations</h4>
                    <ul className="text-sm text-amber-700 space-y-1">
                      {property.aiAnalyses.find(a => a.analysisType === "explainability")?.analysis?.considerations?.map((consideration, index) => (
                        <li key={index} data-testid={`text-consideration-${index}`}>• {consideration}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Property Details */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Property Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Price</p>
                  <p className="font-semibold text-foreground" data-testid="text-modal-price">
                    {formatPrice(property.property?.price || 0)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Area</p>
                  <p className="font-semibold text-foreground" data-testid="text-modal-area">
                    {property.property?.area?.toLocaleString()} sq ft
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Bedrooms</p>
                  <p className="font-semibold text-foreground" data-testid="text-modal-bedrooms">
                    {property.property?.bedrooms} BHK
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Floor</p>
                  <p className="font-semibold text-foreground" data-testid="text-modal-floor">
                    {property.property?.floor}
                  </p>
                </div>
              </div>
            </div>

            {/* ROI Analysis */}
            {property.roiAnalysis && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">Financial Analysis</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Monthly EMI</p>
                    <p className="font-semibold text-foreground" data-testid="text-monthly-emi">
                      ₹{property.roiAnalysis.monthlyEMI.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expected Rental</p>
                    <p className="font-semibold text-green-600" data-testid="text-expected-rental">
                      ₹{property.roiAnalysis.expectedRental.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Net Cash Flow</p>
                    <p className={`font-semibold ${property.roiAnalysis.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-net-cash-flow">
                      ₹{property.roiAnalysis.netCashFlow.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">ROI</p>
                    <p className="font-semibold text-green-600" data-testid="text-modal-roi">
                      {property.roiAnalysis.roiPercentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Transaction Workflow */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Transaction Workflow</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="text-white w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Documentation Verified</p>
                    <p className="text-xs text-muted-foreground">RERA, NOC, and legal clearances confirmed</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">2</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Bank Approval</p>
                    <p className="text-xs text-muted-foreground">Pre-approved by 3 major banks</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted border-2 border-dashed border-border rounded-full flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">3</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">Site Visit</p>
                    <p className="text-xs text-muted-foreground">Schedule your property visit</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button className="flex-1" data-testid="button-schedule-visit">
                <Calendar className="mr-2 h-4 w-4" />
                Schedule Visit
              </Button>
              <Button variant="secondary" className="flex-1" data-testid="button-download-report">
                <Download className="mr-2 h-4 w-4" />
                Download Report
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
