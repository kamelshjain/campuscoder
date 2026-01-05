import axios from 'axios';

/**
 * Multi-Model AI Service
 * Provides fallback between multiple AI models for reliability
 */

interface AIModel {
  name: string;
  apiKey: string;
  endpoint: string;
  type: 'gemini' | 'openai';
}

interface AIRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

interface AIResponse {
  text: string;
  modelUsed: string;
  tokensUsed?: number;
}

export class MultiModelAI {
  private models: AIModel[];

  constructor() {
    this.models = this.initializeModels();
  }

  private initializeModels(): AIModel[] {
    const models: AIModel[] = [];

    // Primary: Gemini 2.0 Flash
    if (process.env.GEMINI_API_KEY) {
      models.push({
        name: 'gemini-2.0-flash-exp',
        apiKey: process.env.GEMINI_API_KEY,
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent',
        type: 'gemini'
      });
    }

    // Backup 1: Gemini 1.5 Flash
    if (process.env.GEMINI_API_KEY) {
      models.push({
        name: 'gemini-1.5-flash',
        apiKey: process.env.GEMINI_API_KEY,
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
        type: 'gemini'
      });
    }

    // Backup 2: OpenAI (if configured)
    if (process.env.OPENAI_API_KEY) {
      models.push({
        name: 'gpt-4o-mini',
        apiKey: process.env.OPENAI_API_KEY,
        endpoint: 'https://api.openai.com/v1/chat/completions',
        type: 'openai'
      });
    }

    return models;
  }

  /**
   * Generate text using AI with automatic fallback
   */
  async generate(request: AIRequest): Promise<AIResponse> {
    const errors: string[] = [];

    // Try each model in order
    for (const model of this.models) {
      try {
        console.log(`Trying AI model: ${model.name}`);
        
        const response = await this.callModel(model, request);
        
        console.log(`✅ Success with ${model.name}`);
        return response;
        
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        console.log(`❌ ${model.name} failed: ${errorMsg}`);
        errors.push(`${model.name}: ${errorMsg}`);
        
        // Continue to next model
        continue;
      }
    }

    // All models failed
    throw new Error(`All AI models failed: ${errors.join('; ')}`);
  }

  /**
   * Call a specific AI model
   */
  private async callModel(model: AIModel, request: AIRequest): Promise<AIResponse> {
    if (model.type === 'gemini') {
      return this.callGemini(model, request);
    } else if (model.type === 'openai') {
      return this.callOpenAI(model, request);
    }
    
    throw new Error(`Unsupported model type: ${model.type}`);
  }

  /**
   * Call Gemini API
   */
  private async callGemini(model: AIModel, request: AIRequest): Promise<AIResponse> {
    const response = await axios.post(
      `${model.endpoint}?key=${model.apiKey}`,
      {
        contents: [{
          parts: [{
            text: request.prompt
          }]
        }],
        generationConfig: {
          temperature: request.temperature || 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: request.maxTokens || 300,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error('No text in Gemini response');
    }

    return {
      text,
      modelUsed: model.name,
      tokensUsed: response.data?.usageMetadata?.totalTokenCount
    };
  }

  /**
   * Call OpenAI API
   */
  private async callOpenAI(model: AIModel, request: AIRequest): Promise<AIResponse> {
    const response = await axios.post(
      model.endpoint,
      {
        model: model.name,
        messages: [
          {
            role: 'user',
            content: request.prompt
          }
        ],
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens || 300
      },
      {
        headers: {
          'Authorization': `Bearer ${model.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    const text = response.data?.choices?.[0]?.message?.content;
    
    if (!text) {
      throw new Error('No text in OpenAI response');
    }

    return {
      text,
      modelUsed: model.name,
      tokensUsed: response.data?.usage?.total_tokens
    };
  }

  /**
   * Check if any models are available
   */
  hasModels(): boolean {
    return this.models.length > 0;
  }

  /**
   * Get list of available models
   */
  getAvailableModels(): string[] {
    return this.models.map(m => m.name);
  }
}

// Export singleton instance
export const multiModelAI = new MultiModelAI();
