import { multiModelAI } from './multiModelAI';

/**
 * Question Analysis Service
 * Generates AI-powered code analysis and improvement suggestions
 */

interface AnalysisRequest {
  questionTitle: string;
  questionDescription: string;
  userCode: string;
  language: string;
  testResults?: {
    passed: number;
    total: number;
  };
}

interface AnalysisResponse {
  improvements: string[];
  betterApproach: string;
  modelUsed: string;
  tokensUsed?: number;
}

// Cache to avoid duplicate API calls
const analysisCache = new Map<string, AnalysisResponse>();

export class QuestionAnalysisService {
  /**
   * Generate AI analysis for user's code submission
   */
  async analyzeCode(request: AnalysisRequest): Promise<AnalysisResponse> {
    // Create cache key
    const cacheKey = this.createCacheKey(request);
    
    // Check cache first
    if (analysisCache.has(cacheKey)) {
      console.log('Returning cached analysis');
      return analysisCache.get(cacheKey)!;
    }

    // Generate analysis using multi-model AI
    const prompt = this.buildPrompt(request);
    
    try {
      const response = await multiModelAI.generate({
        prompt,
        maxTokens: 300,
        temperature: 0.7
      });

      // Parse response
      const analysis = this.parseResponse(response.text);
      
      const result: AnalysisResponse = {
        improvements: analysis.improvements,
        betterApproach: analysis.betterApproach,
        modelUsed: response.modelUsed,
        tokensUsed: response.tokensUsed
      };

      // Cache the result
      analysisCache.set(cacheKey, result);

      return result;
    } catch (error) {
      console.error('Error generating analysis:', error);
      throw new Error('Failed to generate AI analysis');
    }
  }

  /**
   * Build prompt for AI model
   */
  private buildPrompt(request: AnalysisRequest): string {
    const testInfo = request.testResults 
      ? `Tests passed: ${request.testResults.passed}/${request.testResults.total}`
      : '';

    return `Analyze this ${request.language} code for the problem: "${request.questionTitle}"

Problem: ${request.questionDescription}

User's Code:
\`\`\`${request.language}
${request.userCode}
\`\`\`

${testInfo}

Provide:
1. Three specific improvements (be concise, max 15 words each)
2. A better approach (max 50 words)

Format:
IMPROVEMENTS:
- [improvement 1]
- [improvement 2]
- [improvement 3]

BETTER_APPROACH:
[better approach description]`;
  }

  /**
   * Parse AI response into structured format
   */
  private parseResponse(text: string): { improvements: string[]; betterApproach: string } {
    const improvements: string[] = [];
    let betterApproach = '';

    try {
      // Extract improvements section
      const improvementsMatch = text.match(/IMPROVEMENTS:(.*?)(?=BETTER_APPROACH:|$)/s);
      if (improvementsMatch) {
        const improvementsText = improvementsMatch[1];
        const lines = improvementsText.split('\n')
          .map(line => line.trim())
          .filter(line => line.startsWith('-') || line.match(/^\d+\./));
        
        for (const line of lines) {
          const cleaned = line.replace(/^[-\d.]+\s*/, '').trim();
          if (cleaned) {
            improvements.push(cleaned);
          }
        }
      }

      // Extract better approach section
      const approachMatch = text.match(/BETTER_APPROACH:(.*?)$/s);
      if (approachMatch) {
        betterApproach = approachMatch[1].trim();
      }

      // Fallback: if parsing failed, try to extract any bullet points
      if (improvements.length === 0) {
        const bulletPoints = text.match(/[-•]\s*(.+)/g);
        if (bulletPoints) {
          improvements.push(...bulletPoints.slice(0, 3).map(bp => bp.replace(/^[-•]\s*/, '').trim()));
        }
      }

      // Ensure we have at least 3 improvements
      while (improvements.length < 3) {
        improvements.push('Consider edge cases and optimize time complexity');
      }

      // Ensure we have a better approach
      if (!betterApproach) {
        betterApproach = 'Review the algorithm and consider alternative data structures for better performance.';
      }

    } catch (error) {
      console.error('Error parsing AI response:', error);
      // Return default values
      return {
        improvements: [
          'Review variable naming for clarity',
          'Add error handling for edge cases',
          'Optimize time complexity where possible'
        ],
        betterApproach: 'Consider using more efficient data structures and algorithms.'
      };
    }

    return {
      improvements: improvements.slice(0, 3), // Ensure max 3
      betterApproach
    };
  }

  /**
   * Create cache key from request
   */
  private createCacheKey(request: AnalysisRequest): string {
    // Use question title + code hash for caching
    const codeHash = this.simpleHash(request.userCode);
    return `${request.questionTitle}_${codeHash}`;
  }

  /**
   * Simple hash function for caching
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Clear cache (useful for testing or memory management)
   */
  clearCache(): void {
    analysisCache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize(): number {
    return analysisCache.size;
  }
}

// Export singleton instance
export const questionAnalysisService = new QuestionAnalysisService();
