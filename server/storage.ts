import { type User, type InsertUser, type Property, type InsertProperty, type InvestmentCriteria, type InsertInvestmentCriteria, type AiAnalysis, type InsertAiAnalysis, type UserPortfolio } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Property management
  getProperty(id: string): Promise<Property | undefined>;
  getProperties(filters?: {
    city?: string;
    minBudget?: number;
    maxBudget?: number;
    propertyTypes?: string[];
    sortBy?: 'aiScore' | 'roiProjection' | 'price';
    limit?: number;
    offset?: number;
  }): Promise<Property[]>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined>;
  
  // Investment criteria
  getInvestmentCriteria(userId: string): Promise<InvestmentCriteria | undefined>;
  upsertInvestmentCriteria(criteria: InsertInvestmentCriteria): Promise<InvestmentCriteria>;
  
  // AI Analysis
  getAiAnalysis(propertyId: string, analysisType?: string): Promise<AiAnalysis[]>;
  createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis>;
  
  // Portfolio
  getUserPortfolio(userId: string): Promise<UserPortfolio | undefined>;
  updateUserPortfolio(userId: string, updates: Partial<UserPortfolio>): Promise<UserPortfolio>;
  
  // Analytics
  getMarketTrends(city: string): Promise<{ month: string; avgPrice: number; }[]>;
  getRoiDistribution(): Promise<{ range: string; percentage: number; }[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private properties: Map<string, Property>;
  private investmentCriteria: Map<string, InvestmentCriteria>;
  private aiAnalyses: Map<string, AiAnalysis>;
  private userPortfolios: Map<string, UserPortfolio>;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.investmentCriteria = new Map();
    this.aiAnalyses = new Map();
    this.userPortfolios = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample user
    const sampleUser: User = {
      id: "user-1",
      username: "john.investor",
      password: "hashed_password"
    };
    this.users.set("user-1", sampleUser);

    // Create sample properties with realistic data
    const sampleProperties: Property[] = [
      {
        id: "prop-1",
        title: "Prestige Lakeside Habitat - Premium 3BHK",
        location: "Whitefield, Near ITPL",
        city: "Bangalore",
        price: 135, // ₹1.35Cr
        area: 1650,
        bedrooms: 3,
        bathrooms: 3,
        floor: "12th Floor",
        propertyType: "apartment",
        imageUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&h=600",
        description: "Premium 3BHK apartment with modern amenities and excellent connectivity to IT parks.",
        amenities: ["Swimming Pool", "Gym", "IT Hub Proximity", "Metro Connectivity", "Security"],
        coordinates: { lat: 12.9698, lng: 77.7500 },
        aiScore: 88,
        roiProjection: 19.2,
        locationScore: 8.5,
        reraStatus: "verified",
        reraNumber: "PRM/KA/RERA/1251/446/PR/171023/006508",
        legalClearance: true,
        bankApproved: true,
        marketTrend: "rising",
        rentalYield: 3.8,
        expectedAppreciation: 9.2,
        nobrokerId: "whitefield-prestige-1",
        embeddings: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dataLastUpdated: new Date()
      },
      {
        id: "prop-2", 
        title: "Brigade Cornerstone Utopia - 2BHK Premium",
        location: "Electronic City Phase 1",
        city: "Bangalore",
        price: 95, // ₹95L
        area: 1100,
        bedrooms: 2,
        bathrooms: 2,
        floor: "8th Floor",
        propertyType: "apartment",
        imageUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&h=600",
        description: "Modern 2BHK with excellent connectivity to tech parks and metro stations.",
        amenities: ["Club House", "Swimming Pool", "IT Hub Proximity", "Metro Connectivity"],
        coordinates: { lat: 12.8456, lng: 77.6632 },
        aiScore: 85,
        roiProjection: 17.8,
        locationScore: 8.2,
        reraStatus: "verified",
        reraNumber: "PRM/KA/RERA/1251/446/PR/180423/003892",
        legalClearance: true,
        bankApproved: true,
        marketTrend: "stable",
        rentalYield: 3.5,
        expectedAppreciation: 8.1,
        nobrokerId: "electronic-city-brigade-2",
        embeddings: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dataLastUpdated: new Date()
      },
      {
        id: "prop-3",
        title: "Sobha Habitech - Luxurious 4BHK Villa",
        location: "Sarjapur Road, Near Tech Parks",
        city: "Bangalore", 
        price: 185, // ₹1.85Cr
        area: 2100,
        bedrooms: 4,
        bathrooms: 4,
        floor: "Ground + 1",
        propertyType: "villa",
        imageUrl: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&h=600",
        description: "Spacious 4BHK villa with private garden and premium finishing.",
        amenities: ["Private Garden", "Gated Community", "Club House", "IT Hub Proximity"],
        coordinates: { lat: 12.9279, lng: 77.6271 },
        aiScore: 92,
        roiProjection: 21.5,
        locationScore: 9.1,
        reraStatus: "verified", 
        reraNumber: "PRM/KA/RERA/1251/446/PR/190615/004521",
        legalClearance: true,
        bankApproved: true,
        marketTrend: "rising",
        rentalYield: 4.2,
        expectedAppreciation: 10.5,
        nobrokerId: "sarjapur-sobha-3",
        embeddings: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dataLastUpdated: new Date()
      },
      {
        id: "prop-4",
        title: "Godrej Reflections - 2BHK with Lake View",
        location: "Harlur Road, Near Outer Ring Road",
        city: "Bangalore",
        price: 78, // ₹78L
        area: 1050,
        bedrooms: 2,
        bathrooms: 2,
        floor: "5th Floor",
        propertyType: "apartment",
        imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&h=600",
        description: "Affordable 2BHK with scenic lake view and modern amenities.",
        amenities: ["Lake View", "Swimming Pool", "Jogging Track", "Children's Play Area"],
        coordinates: { lat: 12.8988, lng: 77.6379 },
        aiScore: 79,
        roiProjection: 16.3,
        locationScore: 7.5,
        reraStatus: "pending",
        reraNumber: null,
        legalClearance: false,
        bankApproved: true,
        marketTrend: "stable",
        rentalYield: 3.2,
        expectedAppreciation: 7.8,
        nobrokerId: "harlur-godrej-4",
        embeddings: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dataLastUpdated: new Date()
      },
      {
        id: "prop-5",
        title: "Mantri Espana - Premium 3BHK Penthouse",
        location: "Bellandur, ORR Main Road",
        city: "Bangalore",
        price: 165, // ₹1.65Cr
        area: 1850,
        bedrooms: 3,
        bathrooms: 3,
        floor: "15th Floor (Penthouse)",
        propertyType: "apartment",
        imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&h=600",
        description: "Penthouse apartment with panoramic city views and premium amenities.",
        amenities: ["Penthouse", "City View", "Swimming Pool", "Gym", "IT Hub Proximity", "Metro Connectivity"],
        coordinates: { lat: 12.9194, lng: 77.6828 },
        aiScore: 91,
        roiProjection: 20.8,
        locationScore: 8.9,
        reraStatus: "verified",
        reraNumber: "PRM/KA/RERA/1251/446/PR/200312/005124",
        legalClearance: true,
        bankApproved: true,
        marketTrend: "rising",
        rentalYield: 4.1,
        expectedAppreciation: 9.8,
        nobrokerId: "bellandur-mantri-5",
        embeddings: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dataLastUpdated: new Date()
      }
    ];

    // Store sample properties
    sampleProperties.forEach(property => {
      this.properties.set(property.id, property);
    });

    // Create sample AI analyses for properties
    const sampleAnalyses = [
      // Property 1 - Prestige Lakeside Habitat
      {
        id: "analysis-1-scoring",
        propertyId: "prop-1",
        analysisType: "scoring",
        analysis: {
          score: 88,
          roiProjection: 19.2,
          locationScore: 8.5,
          explanation: "Excellent investment opportunity in Whitefield's premium corridor. Strong IT hub proximity and infrastructure development drive consistent appreciation.",
          strengths: ["Prime IT corridor location", "Established developer reputation", "Strong rental demand", "Metro connectivity planned"],
          considerations: ["Premium pricing", "Traffic congestion during peak hours"]
        },
        confidence: 0.92,
        agentUsed: "scoring_agent",
        createdAt: new Date()
      },
      {
        id: "analysis-1-compliance",
        propertyId: "prop-1",
        analysisType: "compliance", 
        analysis: {
          complianceStatus: "verified",
          complianceScore: 95,
          risks: [],
          recommendations: ["Property meets all regulatory requirements"],
          legalClarity: 9.5
        },
        confidence: 0.98,
        agentUsed: "compliance_agent",
        createdAt: new Date()
      },
      {
        id: "analysis-1-negotiation",
        propertyId: "prop-1",
        analysisType: "negotiation",
        analysis: {
          negotiationTips: ["Leverage market comparables in nearby projects", "Highlight any minor maintenance issues", "Time negotiations during monsoon season"],
          priceRange: { min: 128, max: 135 },
          bestTimingAdvice: "Best negotiation window: July-September (monsoon season)",
          leveragePoints: ["Multiple units available", "End-of-quarter developer targets"],
          redFlags: ["No major issues identified"]
        },
        confidence: 0.87,
        agentUsed: "negotiation_agent",
        createdAt: new Date()
      },
      {
        id: "analysis-1-explanation",
        propertyId: "prop-1",
        analysisType: "explainability",
        analysis: {
          explanation: "This Whitefield property offers excellent investment potential due to its strategic location in Bangalore's established IT corridor. The area benefits from robust infrastructure, planned metro connectivity, and consistent appreciation driven by tech industry growth.",
          strengths: ["Established IT hub with major companies", "Planned metro expansion", "Premium amenities and lifestyle", "Strong rental yield potential"],
          considerations: ["Premium pricing reflects prime location", "Traffic congestion during office hours", "Higher maintenance costs for luxury amenities"],
          marketOutlook: "Whitefield market expected to grow 8-12% annually due to continued IT expansion",
          investmentSuitability: "Ideal for investors seeking stable appreciation with premium rental income"
        },
        confidence: 0.91,
        agentUsed: "explainability_agent",
        createdAt: new Date()
      },
      // Property 2 - Brigade Cornerstone
      {
        id: "analysis-2-scoring",
        propertyId: "prop-2",
        analysisType: "scoring",
        analysis: {
          score: 85,
          roiProjection: 17.8,
          locationScore: 8.2,
          explanation: "Solid investment in Electronic City with good connectivity and growing infrastructure. Balanced risk-reward profile for steady returns.",
          strengths: ["Established tech hub", "Metro connectivity", "Affordable pricing", "Good rental demand"],
          considerations: ["Peripheral location", "Limited luxury amenities"]
        },
        confidence: 0.89,
        agentUsed: "scoring_agent",
        createdAt: new Date()
      },
      // Property 3 - Sobha Villa (Premium)
      {
        id: "analysis-3-scoring",
        propertyId: "prop-3",
        analysisType: "scoring",
        analysis: {
          score: 92,
          roiProjection: 21.5,
          locationScore: 9.1,
          explanation: "Premium villa investment with exceptional location and luxury amenities. High appreciation potential in growing Sarjapur corridor.",
          strengths: ["Luxury villa segment", "Prime Sarjapur location", "Private garden", "High-end finishes"],
          considerations: ["Higher entry barrier", "Premium maintenance costs"]
        },
        confidence: 0.94,
        agentUsed: "scoring_agent",
        createdAt: new Date()
      }
    ];

    // Store sample AI analyses
    sampleAnalyses.forEach(analysis => {
      this.aiAnalyses.set(analysis.id, analysis);
    });

    // Create sample portfolio
    const samplePortfolio: UserPortfolio = {
      id: "portfolio-1",
      userId: "user-1",
      totalInvestment: 240, // 2.4Cr in lakhs
      totalProperties: 3,
      averageRoi: 18.3,
      monthlyRental: 85000,
      lastUpdated: new Date()
    };
    this.userPortfolios.set("user-1", samplePortfolio);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProperty(id: string): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async getProperties(filters?: {
    city?: string;
    minBudget?: number;
    maxBudget?: number;
    propertyTypes?: string[];
    sortBy?: 'aiScore' | 'roiProjection' | 'price';
    limit?: number;
    offset?: number;
  }): Promise<Property[]> {
    let properties = Array.from(this.properties.values());

    // Apply filters
    if (filters?.city) {
      properties = properties.filter(p => p.city.toLowerCase() === filters.city!.toLowerCase());
    }
    if (filters?.minBudget) {
      properties = properties.filter(p => p.price >= filters.minBudget!);
    }
    if (filters?.maxBudget) {
      properties = properties.filter(p => p.price <= filters.maxBudget!);
    }
    if (filters?.propertyTypes?.length) {
      properties = properties.filter(p => filters.propertyTypes!.includes(p.propertyType));
    }

    // Sort
    if (filters?.sortBy) {
      properties.sort((a, b) => {
        switch (filters.sortBy) {
          case 'aiScore':
            return (b.aiScore || 0) - (a.aiScore || 0);
          case 'roiProjection':
            return (b.roiProjection || 0) - (a.roiProjection || 0);
          case 'price':
            return a.price - b.price;
          default:
            return 0;
        }
      });
    }

    // Pagination
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 10;
    return properties.slice(offset, offset + limit);
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const id = randomUUID();
    const newProperty: Property = {
      ...property,
      id,
      description: property.description || null,
      imageUrl: property.imageUrl || null,
      floor: property.floor || null,
      amenities: property.amenities || null,
      coordinates: property.coordinates || null,
      aiScore: property.aiScore || null,
      roiProjection: property.roiProjection || null,
      locationScore: property.locationScore || null,
      reraStatus: property.reraStatus || "pending",
      reraNumber: property.reraNumber || null,
      legalClearance: property.legalClearance || null,
      bankApproved: property.bankApproved || null,
      marketTrend: property.marketTrend || null,
      rentalYield: property.rentalYield || null,
      expectedAppreciation: property.expectedAppreciation || null,
      nobrokerId: property.nobrokerId || null,
      embeddings: property.embeddings || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      dataLastUpdated: new Date(),
    };
    this.properties.set(id, newProperty);
    return newProperty;
  }

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined> {
    const property = this.properties.get(id);
    if (!property) return undefined;
    
    const updatedProperty = { ...property, ...updates, updatedAt: new Date() };
    this.properties.set(id, updatedProperty);
    return updatedProperty;
  }

  async getInvestmentCriteria(userId: string): Promise<InvestmentCriteria | undefined> {
    return Array.from(this.investmentCriteria.values()).find(c => c.userId === userId);
  }

  async upsertInvestmentCriteria(criteria: InsertInvestmentCriteria): Promise<InvestmentCriteria> {
    const existing = Array.from(this.investmentCriteria.values()).find(c => c.userId === criteria.userId);
    
    if (existing) {
      const updated: InvestmentCriteria = { ...existing, ...criteria };
      this.investmentCriteria.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const newCriteria: InvestmentCriteria = {
        ...criteria,
        id,
        userId: criteria.userId || null,
        minBudget: criteria.minBudget || null,
        maxBudget: criteria.maxBudget || null,
        preferredLocations: criteria.preferredLocations || null,
        propertyTypes: criteria.propertyTypes || null,
        investmentGoals: criteria.investmentGoals || null,
        locationWeight: criteria.locationWeight || null,
        roiWeight: criteria.roiWeight || null,
        complianceWeight: criteria.complianceWeight || null,
        createdAt: new Date()
      };
      this.investmentCriteria.set(id, newCriteria);
      return newCriteria;
    }
  }

  async getAiAnalysis(propertyId: string, analysisType?: string): Promise<AiAnalysis[]> {
    return Array.from(this.aiAnalyses.values()).filter(a => 
      a.propertyId === propertyId && (!analysisType || a.analysisType === analysisType)
    );
  }

  async createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis> {
    const id = randomUUID();
    const newAnalysis: AiAnalysis = {
      ...analysis,
      id,
      propertyId: analysis.propertyId || null,
      analysis: analysis.analysis as any || null,
      confidence: analysis.confidence || null,
      createdAt: new Date()
    };
    this.aiAnalyses.set(id, newAnalysis);
    return newAnalysis;
  }

  async getUserPortfolio(userId: string): Promise<UserPortfolio | undefined> {
    return this.userPortfolios.get(userId);
  }

  async updateUserPortfolio(userId: string, updates: Partial<UserPortfolio>): Promise<UserPortfolio> {
    const existing = this.userPortfolios.get(userId);
    const portfolio: UserPortfolio = existing 
      ? { ...existing, ...updates, lastUpdated: new Date() }
      : { 
          id: randomUUID(), 
          userId, 
          totalInvestment: 0, 
          totalProperties: 0, 
          averageRoi: 0, 
          monthlyRental: 0, 
          lastUpdated: new Date(),
          ...updates 
        };
    
    this.userPortfolios.set(userId, portfolio);
    return portfolio;
  }

  async getMarketTrends(city: string): Promise<{ month: string; avgPrice: number; }[]> {
    // Simulated market trends
    return [
      { month: 'Jan', avgPrice: 85 },
      { month: 'Feb', avgPrice: 87 },
      { month: 'Mar', avgPrice: 92 },
      { month: 'Apr', avgPrice: 89 },
      { month: 'May', avgPrice: 95 },
      { month: 'Jun', avgPrice: 98 }
    ];
  }

  async getRoiDistribution(): Promise<{ range: string; percentage: number; }[]> {
    return [
      { range: '15-20%', percentage: 65 },
      { range: '20-25%', percentage: 25 },
      { range: '25%+', percentage: 10 }
    ];
  }
}

export const storage = new MemStorage();
