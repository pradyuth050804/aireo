import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiAgents } from "./services/aiAgents";
import { noBrokerIntegration } from "./services/nobrokterIntegration";
import { vectorDB } from "./services/vectorDB";
import { roiCalculator } from "./services/roiCalculator";
import { insertPropertySchema, insertInvestmentCriteriaSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get properties with filters and AI scoring
  app.get("/api/properties", async (req, res) => {
    try {
      const { 
        city, 
        minBudget, 
        maxBudget, 
        propertyTypes, 
        sortBy = 'aiScore',
        limit = 10,
        offset = 0 
      } = req.query;

      const filters = {
        city: city as string,
        minBudget: minBudget ? parseInt(minBudget as string) : undefined,
        maxBudget: maxBudget ? parseInt(maxBudget as string) : undefined,
        propertyTypes: propertyTypes ? (propertyTypes as string).split(',') : undefined,
        sortBy: sortBy as 'aiScore' | 'roiProjection' | 'price',
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const properties = await storage.getProperties(filters);
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  // Get property details with AI analysis
  app.get("/api/properties/:id", async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }

      const aiAnalyses = await storage.getAiAnalysis(property.id);
      const roiAnalysis = roiCalculator.calculateROI(property);

      res.json({
        property,
        aiAnalyses,
        roiAnalysis
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch property details" });
    }
  });

  // Search properties from NoBroker (real-time)
  app.post("/api/properties/search-nobroker", async (req, res) => {
    try {
      const { location, propertyType, minPrice, maxPrice, bhkType } = req.body;
      
      const nobrokterProperties = await noBrokerIntegration.searchProperties({
        location,
        propertyType,
        minPrice,
        maxPrice,
        bhkType
      });

      // Convert and store properties
      const storedProperties = [];
      for (const nbProperty of nobrokterProperties) {
        const propertyData = {
          title: nbProperty.title,
          location: nbProperty.location,
          city: location,
          price: noBrokerIntegration.parsePriceToLakhs(nbProperty.price),
          area: noBrokerIntegration.parseAreaToSqFt(nbProperty.area),
          bedrooms: nbProperty.bedrooms,
          bathrooms: nbProperty.bathrooms,
          floor: nbProperty.floor,
          propertyType: propertyType || "apartment",
          imageUrl: nbProperty.images[0] || "",
          description: nbProperty.description,
          amenities: nbProperty.amenities,
          coordinates: nbProperty.coordinates,
          nobrokerId: nbProperty.url,
          reraStatus: nbProperty.rera ? "verified" : "pending",
          reraNumber: nbProperty.rera
        };

        const property = await storage.createProperty(propertyData);
        
        // Generate AI analysis
        const analyses = await aiAgents.orchestrateAnalysis(property);
        for (const analysis of analyses) {
          await storage.createAiAnalysis(analysis);
        }

        // Update property with AI scores
        const scoringAnalysis = analyses.find(a => a.analysisType === "scoring");
        if (scoringAnalysis?.analysis) {
          await storage.updateProperty(property.id, {
            aiScore: typeof scoringAnalysis.analysis.score === 'number' ? scoringAnalysis.analysis.score : null,
            roiProjection: typeof scoringAnalysis.analysis.roiProjection === 'number' ? scoringAnalysis.analysis.roiProjection : null,
            locationScore: typeof scoringAnalysis.analysis.locationScore === 'number' ? scoringAnalysis.analysis.locationScore : null
          });
        }

        // Store in vector DB
        vectorDB.storePropertyEmbedding(property.id, property);
        
        storedProperties.push(property);
      }

      res.json(storedProperties);
    } catch (error) {
      console.error("Property search failed:", error);
      res.status(500).json({ error: "Failed to search properties" });
    }
  });

  // Get/Update investment criteria
  app.get("/api/investment-criteria/:userId", async (req, res) => {
    try {
      const criteria = await storage.getInvestmentCriteria(req.params.userId);
      res.json(criteria);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch investment criteria" });
    }
  });

  app.post("/api/investment-criteria", async (req, res) => {
    try {
      const validatedData = insertInvestmentCriteriaSchema.parse(req.body);
      const criteria = await storage.upsertInvestmentCriteria(validatedData);
      res.json(criteria);
    } catch (error) {
      res.status(400).json({ error: "Invalid investment criteria data" });
    }
  });

  // Calculate ROI for property
  app.post("/api/properties/:id/roi", async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }

      const roiAnalysis = roiCalculator.calculateROI(property, req.body);
      res.json(roiAnalysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate ROI" });
    }
  });

  // Get similar properties using vector search
  app.get("/api/properties/:id/similar", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 5;
      const similarResults = vectorDB.findSimilarProperties(req.params.id, limit);
      
      const similarProperties = [];
      for (const result of similarResults) {
        const property = await storage.getProperty(result.propertyId);
        if (property) {
          similarProperties.push({
            property,
            similarity: result.similarity
          });
        }
      }

      res.json(similarProperties);
    } catch (error) {
      res.status(500).json({ error: "Failed to find similar properties" });
    }
  });

  // Get user portfolio
  app.get("/api/portfolio/:userId", async (req, res) => {
    try {
      const portfolio = await storage.getUserPortfolio(req.params.userId);
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  // Get market analytics
  app.get("/api/analytics/market-trends", async (req, res) => {
    try {
      const { city = "Bangalore" } = req.query;
      const trends = await storage.getMarketTrends(city as string);
      res.json(trends);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market trends" });
    }
  });

  app.get("/api/analytics/roi-distribution", async (req, res) => {
    try {
      const distribution = await storage.getRoiDistribution();
      res.json(distribution);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ROI distribution" });
    }
  });

  // AI agent endpoints
  app.post("/api/ai/analyze-property/:id", async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }

      const analyses = await aiAgents.orchestrateAnalysis(property);
      
      // Store analyses
      for (const analysis of analyses) {
        await storage.createAiAnalysis(analysis);
      }

      res.json(analyses);
    } catch (error) {
      console.error("AI analysis failed:", error);
      res.status(500).json({ error: "Failed to analyze property" });
    }
  });

  app.get("/api/ai/market-insights", async (req, res) => {
    try {
      const { city = "Bangalore" } = req.query;
      
      // Get market insights without AI for now (until OpenRouter is configured)
      const mockInsight = {
        marketInsight: `${city} real estate market showing strong growth with 8-12% appreciation. IT corridor expansion driving demand in premium locations.`,
        strengths: ["Strong IT presence", "Infrastructure development", "High rental demand"],
        considerations: ["Traffic congestion", "Water scarcity", "High property taxes"],
        recommendedAction: "Buy - Market conditions favorable for investment"
      };

      res.json(mockInsight);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate market insights" });
    }
  });

  // Trigger live property search and analysis
  app.post("/api/properties/live-search", async (req, res) => {
    try {
      const { location, budget, propertyType } = req.body;
      
      // First, get fresh properties from NoBroker
      let freshProperties: any[] = [];
      try {
        freshProperties = await noBrokerIntegration.searchProperties({
          location,
          propertyType,
          maxPrice: budget
        });
        
        // Convert NoBroker properties to our schema and store them
        for (const nbProperty of freshProperties.slice(0, 5)) { // Limit to 5 new properties
          const propertyData = {
            title: nbProperty.title,
            location: nbProperty.location,
            city: "Bangalore",
            price: typeof nbProperty.price === 'string' ? 
              noBrokerIntegration.parsePriceToLakhs(nbProperty.price) : nbProperty.price,
            area: typeof nbProperty.area === 'string' ? 
              noBrokerIntegration.parseAreaToSqFt(nbProperty.area) : nbProperty.area,
            bedrooms: nbProperty.bedrooms,
            bathrooms: nbProperty.bathrooms,
            floor: nbProperty.floor,
            propertyType: nbProperty.propertyType || "apartment",
            imageUrl: nbProperty.imageUrl,
            description: nbProperty.description,
            amenities: nbProperty.amenities,
            coordinates: nbProperty.coordinates,
            reraStatus: nbProperty.reraStatus || "pending",
            reraNumber: nbProperty.reraNumber,
            legalClearance: nbProperty.legalClearance || false,
            bankApproved: nbProperty.bankApproved || false,
            marketTrend: nbProperty.marketTrend || "stable",
            rentalYield: nbProperty.rentalYield,
            expectedAppreciation: nbProperty.expectedAppreciation,
            nobrokerId: nbProperty.nobrokerId
          };

          // Store the new property
          const storedProperty = await storage.createProperty(propertyData);
          
          // Trigger AI analysis for the new property
          try {
            const criteria = await storage.getInvestmentCriteriaByUser("user-1");
            if (criteria) {
              await runCompleteAIAnalysis(storedProperty, criteria);
            }
          } catch (error) {
            console.error(`Failed to run AI analysis for property ${storedProperty.id}:`, error);
          }
        }
      } catch (error) {
        console.error("NoBroker search failed, using existing properties:", error);
      }

      // Get all properties that match criteria (including newly added ones)
      const matchingProperties = await storage.getProperties({
        city: location,
        maxBudget: budget,
        propertyTypes: propertyType ? [propertyType] : undefined,
        sortBy: 'aiScore',
        limit: 20
      });

      // Simulate AI analysis on found properties
      for (const property of matchingProperties) {
        try {
          // Check if AI analysis already exists
          const existingAnalysis = await storage.getAiAnalysis(property.id);
          if (existingAnalysis.length === 0) {
            // Generate mock AI analysis (replace with real AI when OpenRouter is available)
            const mockAnalyses = [
              {
                propertyId: property.id,
                analysisType: "scoring",
                analysis: {
                  score: property.aiScore,
                  roiProjection: property.roiProjection,
                  locationScore: property.locationScore,
                  explanation: `Property scored ${property.aiScore}/100 based on location, amenities, and market conditions.`
                },
                confidence: 0.9,
                agentUsed: "scoring_agent"
              },
              {
                propertyId: property.id,
                analysisType: "compliance",
                analysis: {
                  complianceStatus: property.reraStatus,
                  risks: property.reraStatus === "verified" ? [] : ["RERA registration pending"]
                },
                confidence: 0.95,
                agentUsed: "compliance_agent"
              }
            ];

            for (const analysis of mockAnalyses) {
              await storage.createAiAnalysis(analysis);
            }
          }
        } catch (error) {
          console.error(`Failed to analyze property ${property.id}:`, error);
        }
      }

      res.json({
        properties: matchingProperties,
        totalFound: matchingProperties.length,
        searchCriteria: { location, budget, propertyType }
      });
    } catch (error) {
      console.error("Live search failed:", error);
      res.status(500).json({ error: "Failed to perform live property search" });
    }
  });

  // Helper method to run complete AI analysis on a property
  async function runCompleteAIAnalysis(property: Property, criteria: InvestmentCriteria) {
    try {
      // Run all AI agents in parallel for comprehensive analysis
      const [scoringResult, complianceResult, negotiationResult, explanationResult] = await Promise.allSettled([
        aiAgents.scoreInvestment(property, criteria),
        aiAgents.checkCompliance(property),
        aiAgents.getNegotiationTips(property, {}),
        aiAgents.explainInvestment(property, {})
      ]);

      // Store successful analyses
      const analyses = [
        { type: "scoring", result: scoringResult },
        { type: "compliance", result: complianceResult },
        { type: "negotiation", result: negotiationResult },
        { type: "explainability", result: explanationResult }
      ];

      for (const { type, result } of analyses) {
        if (result.status === "fulfilled" && result.value) {
          await storage.createAiAnalysis({
            propertyId: property.id,
            analysisType: type,
            analysis: result.value,
            confidence: 0.85,
            agentUsed: `${type}_agent`
          });
        } else {
          console.error(`${type} analysis failed:`, result.status === "rejected" ? result.reason : "Unknown error");
        }
      }

      // Update property with AI scores
      if (scoringResult.status === "fulfilled" && scoringResult.value) {
        await storage.updateProperty(property.id, {
          aiScore: typeof scoringResult.value.score === 'number' ? scoringResult.value.score : property.aiScore,
          roiProjection: typeof scoringResult.value.roiProjection === 'number' ? scoringResult.value.roiProjection : property.roiProjection,
          locationScore: typeof scoringResult.value.locationScore === 'number' ? scoringResult.value.locationScore : property.locationScore
        });
      }
    } catch (error) {
      console.error("Complete AI analysis failed:", error);
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}
