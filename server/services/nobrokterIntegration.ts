export interface NoBrokerProperty {
  url: string;
  title: string;
  price: string;
  location: string;
  area: string;
  bedrooms: number;
  bathrooms: number;
  floor: string;
  amenities: string[];
  images: string[];
  description: string;
  coordinates?: { lat: number; lng: number };
  rera?: string;
}

export class NoBrokerIntegration {
  private apifyToken: string;

  constructor() {
    this.apifyToken = process.env.APIFY_API_TOKEN || process.env.APIFY_TOKEN || "";
  }

  // Scrape property details using Apify NoBroker scraper
  async scrapePropertyDetails(urls: string[]): Promise<NoBrokerProperty[]> {
    if (!this.apifyToken) {
      throw new Error("Apify API token not configured");
    }

    const input = {
      urls: urls,
      max_retries_per_url: 2,
      proxy: {
        useApifyProxy: false
      }
    };

    try {
      const response = await fetch(
        `https://api.apify.com/v2/acts/ecomscrape~nobroker-property-details-page-scraper/run-sync-get-dataset-items?token=${this.apifyToken}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input)
        }
      );

      if (!response.ok) {
        throw new Error(`Apify API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformApifyData(data);
    } catch (error) {
      console.error("NoBroker scraping failed:", error);
      throw error;
    }
  }

  // Search properties by location and criteria
  async searchProperties(criteria: {
    location: string;
    propertyType?: string;
    minPrice?: number;
    maxPrice?: number;
    bhkType?: string;
  }): Promise<NoBrokerProperty[]> {
    if (!this.apifyToken) {
      throw new Error("Apify API token not configured");
    }

    const searchInput = {
      location: criteria.location,
      property_type: criteria.propertyType || "apartment",
      min_price: criteria.minPrice,
      max_price: criteria.maxPrice,
      bhk_type: criteria.bhkType,
      max_properties: 50
    };

    try {
      const response = await fetch(
        `https://api.apify.com/v2/acts/ecomscrape~nobroker-property-search-scraper/run-sync-get-dataset-items?token=${this.apifyToken}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(searchInput)
        }
      );

      if (!response.ok) {
        throw new Error(`Apify search API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformApifyData(data);
    } catch (error) {
      console.error("NoBroker search failed:", error);
      throw error;
    }
  }

  private transformApifyData(data: any[]): NoBrokerProperty[] {
    return data.map(item => ({
      url: item.url || '',
      title: item.title || item.property_title || '',
      price: item.price || '',
      location: item.location || item.address || '',
      area: item.area || item.carpet_area || '',
      bedrooms: this.extractNumber(item.bedrooms || item.bhk_type || ''),
      bathrooms: this.extractNumber(item.bathrooms || ''),
      floor: item.floor || '',
      amenities: item.amenities || [],
      images: item.images || [],
      description: item.description || '',
      coordinates: item.coordinates,
      rera: item.rera_number || item.rera
    }));
  }

  private extractNumber(text: string): number {
    const match = text.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
  }

  // Convert price string to lakhs
  parsePriceToLakhs(priceStr: string): number {
    const cleanPrice = priceStr.replace(/[₹,\s]/g, '');
    
    if (cleanPrice.includes('Crore') || cleanPrice.includes('Cr')) {
      const num = parseFloat(cleanPrice.replace(/[^\d.]/g, ''));
      return num * 100; // Convert crores to lakhs
    } else if (cleanPrice.includes('Lakh') || cleanPrice.includes('L')) {
      return parseFloat(cleanPrice.replace(/[^\d.]/g, ''));
    } else {
      // Assume it's already in lakhs or raw number
      return parseFloat(cleanPrice) / 100000; // Convert to lakhs if raw number
    }
  }

  // Parse area to square feet
  parseAreaToSqFt(areaStr: string): number {
    const cleanArea = areaStr.replace(/[,\s]/g, '');
    const sqFtMatch = cleanArea.match(/(\d+(?:\.\d+)?)\s*(?:sq\.?\s*ft|sqft)/i);
    
    if (sqFtMatch) {
      return parseFloat(sqFtMatch[1]);
    }
    
    // If no unit specified, assume sq ft
    const numMatch = cleanArea.match(/\d+(?:\.\d+)?/);
    return numMatch ? parseFloat(numMatch[0]) : 0;
  }
}

export const noBrokerIntegration = new NoBrokerIntegration();
