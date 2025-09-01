# Overview

This is a comprehensive real estate investment platform that leverages AI to help investors find and analyze properties. The system combines data aggregation from external sources like NoBroker with sophisticated AI analysis to provide investment recommendations, ROI calculations, and market insights. The platform features a React-based frontend with a Node.js/Express backend, utilizing Drizzle ORM for database management and PostgreSQL for data storage.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built with React 18 and TypeScript, using Vite as the build tool. The UI framework is based on shadcn/ui components with Tailwind CSS for styling. State management is handled through React Query (@tanstack/react-query) for server state and local React state for UI interactions. The routing system uses Wouter for client-side navigation.

**Key Frontend Components:**
- Dashboard with property listings and analytics
- Advanced search filters with investment criteria
- Property comparison tools
- ROI calculator with projections
- Interactive charts for market analysis
- Modal-based property detail views

## Backend Architecture
The server follows a REST API architecture using Express.js with TypeScript. The system implements a modular service-oriented design with separate services for AI processing, external integrations, ROI calculations, and vector database operations.

**Core Services:**
- **AI Agents Service**: Uses OpenAI GPT-5 for property scoring, data processing, and investment analysis
- **NoBroker Integration**: Scrapes property data using Apify API for real-time property information
- **ROI Calculator**: Performs comprehensive financial analysis including EMI calculations, appreciation projections, and payback periods
- **Vector Database**: Simulated similarity matching for property recommendations
- **Storage Layer**: Abstracted data access layer supporting both in-memory and database persistence

## Database Design
The system uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema includes:
- **Users**: Basic user management and authentication
- **Properties**: Comprehensive property data with AI-generated scores and market metrics
- **Investment Criteria**: User-specific investment preferences and goals
- **AI Analysis**: Stored AI-generated insights and recommendations
- **User Portfolios**: Investment tracking and performance metrics

**Key Features:**
- RERA compliance tracking
- Vector embeddings for similarity search
- Market trend analytics
- ROI projections and performance tracking

## AI Integration Architecture
The platform implements a multi-agent AI system:
- **Data Ingestion Agent**: Processes and normalizes raw property data
- **Scoring Agent**: Calculates investment scores based on multiple factors
- **Analysis Agent**: Provides detailed investment insights and recommendations
- **Risk Assessment Agent**: Evaluates compliance and market risks

## External Dependencies

- **Database**: PostgreSQL with Neon serverless hosting
- **AI Services**: OpenAI API (GPT-5) for property analysis and scoring
- **Data Scraping**: Apify API for NoBroker property data extraction
- **UI Components**: Radix UI primitives with shadcn/ui styling
- **Charts**: Chart.js for analytics visualization
- **Styling**: Tailwind CSS with custom design tokens
- **Development**: Vite for frontend bundling, tsx for TypeScript execution
- **Session Management**: PostgreSQL-based session storage with connect-pg-simple