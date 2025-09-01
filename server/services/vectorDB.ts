import { Property } from "@shared/schema";

// Simulated ChromaDB for property similarity matching
export class VectorDBService {
  private propertyEmbeddings: Map<string, number[]> = new Map();

  // Generate embeddings for property (simulated)
  generatePropertyEmbedding(property: Property): number[] {
    // In a real implementation, this would use a proper embedding model
    // For simulation, we'll create a 128-dimensional vector based on property features
    const features = [
      property.price / 1000, // normalize price
      property.area / 100, // normalize area
      property.bedrooms,
      property.bathrooms,
      property.locationScore || 5, // default location score
      property.aiScore || 50, // default AI score
      property.roiProjection || 15, // default ROI
      // Add more features based on amenities, location, etc.
    ];

    // Pad or truncate to 128 dimensions
    const embedding = new Array(128).fill(0);
    features.forEach((feature, index) => {
      if (index < 128) {
        embedding[index] = feature;
      }
    });

    // Add some randomness to simulate real embeddings
    for (let i = features.length; i < 128; i++) {
      embedding[i] = Math.random() * 2 - 1; // Random between -1 and 1
    }

    return embedding;
  }

  // Store property embedding
  storePropertyEmbedding(propertyId: string, property: Property): void {
    const embedding = this.generatePropertyEmbedding(property);
    this.propertyEmbeddings.set(propertyId, embedding);
  }

  // Calculate cosine similarity between two vectors
  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // Find similar properties using vector similarity
  findSimilarProperties(targetPropertyId: string, limit: number = 5): {
    propertyId: string;
    similarity: number;
  }[] {
    const targetEmbedding = this.propertyEmbeddings.get(targetPropertyId);
    if (!targetEmbedding) {
      return [];
    }

    const similarities: { propertyId: string; similarity: number; }[] = [];

    this.propertyEmbeddings.forEach((embedding, propertyId) => {
      if (propertyId !== targetPropertyId) {
        const similarity = this.cosineSimilarity(targetEmbedding, embedding);
        similarities.push({ propertyId, similarity });
      }
    });

    // Sort by similarity and return top results
    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }

  // Search properties by criteria (vector similarity)
  searchByCriteria(criteria: {
    budget?: number;
    area?: number;
    bedrooms?: number;
    location?: string;
    investmentGoals?: string[];
  }, limit: number = 10): {
    propertyId: string;
    relevanceScore: number;
  }[] {
    // Create a query vector based on criteria
    const queryVector = new Array(128).fill(0);
    
    if (criteria.budget) queryVector[0] = criteria.budget / 1000;
    if (criteria.area) queryVector[1] = criteria.area / 100;
    if (criteria.bedrooms) queryVector[2] = criteria.bedrooms;

    // Calculate relevance scores
    const relevanceScores: { propertyId: string; relevanceScore: number; }[] = [];

    this.propertyEmbeddings.forEach((embedding, propertyId) => {
      const relevance = this.cosineSimilarity(queryVector, embedding);
      relevanceScores.push({ propertyId, relevanceScore: relevance });
    });

    return relevanceScores
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);
  }

  // Get embedding statistics
  getEmbeddingStats(): {
    totalProperties: number;
    avgDimensions: number;
  } {
    return {
      totalProperties: this.propertyEmbeddings.size,
      avgDimensions: 128
    };
  }
}

export const vectorDB = new VectorDBService();
