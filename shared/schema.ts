import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  location: text("location").notNull(),
  city: text("city").notNull(),
  price: integer("price").notNull(), // in lakhs
  area: integer("area").notNull(), // sq ft
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  floor: text("floor"),
  propertyType: text("property_type").notNull(), // apartment, villa, etc
  imageUrl: text("image_url"),
  description: text("description"),
  amenities: text("amenities").array(),
  coordinates: json("coordinates").$type<{ lat: number; lng: number }>(),
  
  // AI Analysis Fields
  aiScore: integer("ai_score"), // 0-100
  roiProjection: real("roi_projection"), // percentage
  locationScore: real("location_score"), // 0-10
  
  // Compliance Fields
  reraStatus: text("rera_status").notNull().default("pending"), // verified, pending, not_registered
  reraNumber: text("rera_number"),
  legalClearance: boolean("legal_clearance").default(false),
  bankApproved: boolean("bank_approved").default(false),
  
  // Market Data
  marketTrend: text("market_trend"), // rising, stable, declining
  rentalYield: real("rental_yield"), // percentage
  expectedAppreciation: real("expected_appreciation"), // percentage
  
  // NoBroker Data
  nobrokerId: text("nobroker_id").unique(),
  dataLastUpdated: timestamp("data_last_updated").defaultNow(),
  
  // Vector Embeddings (simulated)
  embeddings: real("embeddings").array(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const investmentCriteria = pgTable("investment_criteria", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  minBudget: integer("min_budget"), // in lakhs
  maxBudget: integer("max_budget"), // in lakhs
  preferredLocations: text("preferred_locations").array(),
  propertyTypes: text("property_types").array(),
  investmentGoals: text("investment_goals").array(), // rental_income, appreciation, tax_benefits
  locationWeight: real("location_weight").default(0.4),
  roiWeight: real("roi_weight").default(0.35),
  complianceWeight: real("compliance_weight").default(0.25),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiAnalysis = pgTable("ai_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").references(() => properties.id),
  analysisType: text("analysis_type").notNull(), // scoring, explainability, negotiation, compliance
  analysis: json("analysis").$type<{
    score?: number;
    explanation?: string;
    strengths?: string[];
    considerations?: string[];
    negotiationTips?: string[];
    complianceStatus?: string;
    risks?: string[];
  }>(),
  confidence: real("confidence"), // 0-1
  agentUsed: text("agent_used").notNull(), // gpt-5, scoring_agent, etc
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPortfolio = pgTable("user_portfolio", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  totalInvestment: integer("total_investment").default(0), // in lakhs
  totalProperties: integer("total_properties").default(0),
  averageRoi: real("average_roi").default(0),
  monthlyRental: integer("monthly_rental").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  dataLastUpdated: true,
});

export const insertInvestmentCriteriaSchema = createInsertSchema(investmentCriteria).omit({
  id: true,
  createdAt: true,
});

export const insertAiAnalysisSchema = createInsertSchema(aiAnalysis).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

export type InsertInvestmentCriteria = z.infer<typeof insertInvestmentCriteriaSchema>;
export type InvestmentCriteria = typeof investmentCriteria.$inferSelect;

export type InsertAiAnalysis = z.infer<typeof insertAiAnalysisSchema>;
export type AiAnalysis = typeof aiAnalysis.$inferSelect;

export type UserPortfolio = typeof userPortfolio.$inferSelect;
