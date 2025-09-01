import OpenAI from "openai";
import { Property, InsertAiAnalysis } from "@shared/schema";

// Using OpenRouter to access GPT-5 and other models
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "https://github.com/replit/ai-reo",
    "X-Title": "AI-REO Real Estate Platform",
  }
});

export class AIAgentSystem {
  
  // Data Ingestion Agent - Processes raw property data
  async processPropertyData(rawData: any): Promise<Partial<Property>> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: "You are a data ingestion agent for real estate. Extract and normalize property data into a structured format. Respond with JSON."
      }, {
        role: "user",
        content: `Process this property data: ${JSON.stringify(rawData)}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Scoring Agent - Calculates AI scores and ROI projections
  async scoreProperty(property: Property, marketData?: any): Promise<{
    aiScore: number;
    roiProjection: number;
    locationScore: number;
    explanation: string;
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are a property scoring agent. Analyze properties and provide:
        - aiScore (0-100): Overall investment potential
        - roiProjection (percentage): Expected ROI over 5 years
        - locationScore (0-10): Location quality and growth potential
        - explanation: Brief reasoning for the scores
        Respond with JSON.`
      }, {
        role: "user",
        content: `Score this property: ${JSON.stringify(property)}. Market context: ${JSON.stringify(marketData || {})}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Compliance Agent - Checks RERA and legal status
  async checkCompliance(property: Property): Promise<{
    reraStatus: string;
    legalClearance: boolean;
    bankApproved: boolean;
    complianceScore: number;
    risks: string[];
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are a compliance verification agent. Check property legal status and provide:
        - reraStatus: "verified", "pending", or "not_registered"
        - legalClearance: boolean
        - bankApproved: boolean  
        - complianceScore: 0-100
        - risks: array of potential legal/compliance risks
        Respond with JSON.`
      }, {
        role: "user",
        content: `Check compliance for: ${JSON.stringify(property)}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Explainability Agent - Provides investment insights
  async explainInvestment(property: Property, analysis: any): Promise<{
    strengths: string[];
    considerations: string[];
    marketInsight: string;
    recommendedAction: string;
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are an explainability agent for real estate investments. Provide clear insights:
        - strengths: array of investment advantages
        - considerations: array of potential concerns
        - marketInsight: current market analysis
        - recommendedAction: clear investment recommendation
        Respond with JSON.`
      }, {
        role: "user",
        content: `Explain this investment: Property: ${JSON.stringify(property)}, Analysis: ${JSON.stringify(analysis)}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Negotiation Agent - Provides negotiation strategies
  async getNegotiationInsights(property: Property, marketData?: any): Promise<{
    negotiationTips: string[];
    priceRange: { min: number; max: number; };
    bestApproach: string;
    marketLeverage: string[];
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are a negotiation strategy agent for real estate. Provide:
        - negotiationTips: array of specific negotiation strategies
        - priceRange: realistic min/max negotiation range in lakhs
        - bestApproach: recommended negotiation approach
        - marketLeverage: market factors to use in negotiation
        Respond with JSON.`
      }, {
        role: "user",
        content: `Negotiation strategy for: ${JSON.stringify(property)}. Market: ${JSON.stringify(marketData || {})}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Transaction Agent - Manages workflow
  async getTransactionWorkflow(property: Property): Promise<{
    currentStage: string;
    nextSteps: string[];
    timeline: { step: string; duration: string; status: string; }[];
    requiredDocuments: string[];
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are a transaction workflow agent. Provide:
        - currentStage: current transaction stage
        - nextSteps: array of immediate next actions
        - timeline: array of workflow steps with duration and status
        - requiredDocuments: documents needed for transaction
        Respond with JSON.`
      }, {
        role: "user",
        content: `Transaction workflow for: ${JSON.stringify(property)}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Alias method for backward compatibility
  async getNegotiationTips(property: Property, marketData?: any): Promise<{
    negotiationTips: string[];
    priceRange: { min: number; max: number; };
    bestApproach: string;
    marketLeverage: string[];
  }> {
    return this.getNegotiationInsights(property, marketData);
  }

  // Investment Scoring - Comprehensive scoring for properties
  async scoreInvestment(property: Property, criteria?: any): Promise<{
    score: number;
    roiProjection: number;
    locationScore: number;
    explanation: string;
    strengths: string[];
    considerations: string[];
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{
        role: "system",
        content: `You are an investment scoring agent. Analyze properties and provide:
        - score (0-100): Overall investment potential
        - roiProjection (percentage): Expected ROI over 5 years
        - locationScore (0-10): Location quality and growth potential
        - explanation: Brief reasoning for the scores
        - strengths: Array of investment advantages
        - considerations: Array of potential concerns
        Respond with JSON.`
      }, {
        role: "user",
        content: `Score this investment: Property: ${JSON.stringify(property)}. Criteria: ${JSON.stringify(criteria || {})}`
      }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  // Orchestrator - Coordinates all agents
  async orchestrateAnalysis(property: Property): Promise<InsertAiAnalysis[]> {
    const analyses: InsertAiAnalysis[] = [];

    try {
      // Run scoring analysis
      const scoring = await this.scoreProperty(property);
      analyses.push({
        propertyId: property.id,
        analysisType: "scoring",
        analysis: scoring,
        confidence: 0.9,
        agentUsed: "scoring_agent"
      });

      // Run compliance check
      const compliance = await this.checkCompliance(property);
      analyses.push({
        propertyId: property.id,
        analysisType: "compliance",
        analysis: compliance,
        confidence: 0.95,
        agentUsed: "compliance_agent"
      });

      // Run explainability analysis
      const explanation = await this.explainInvestment(property, scoring);
      analyses.push({
        propertyId: property.id,
        analysisType: "explainability",
        analysis: explanation,
        confidence: 0.85,
        agentUsed: "explainability_agent"
      });

      // Run negotiation insights
      const negotiation = await this.getNegotiationInsights(property);
      analyses.push({
        propertyId: property.id,
        analysisType: "negotiation",
        analysis: negotiation,
        confidence: 0.8,
        agentUsed: "negotiation_agent"
      });

    } catch (error) {
      console.error("AI analysis failed:", error);
    }

    return analyses;
  }
}

export const aiAgents = new AIAgentSystem();
