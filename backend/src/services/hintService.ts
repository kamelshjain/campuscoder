import axios from 'axios';

interface HintRequest {
  code: string;
  problemDescription: string;
  language: string;
}

interface HintResponse {
  hints: [string, string, string];
  confidence: number;
}

/**
 * Validates that a hint doesn't contain code snippets
 * Checks for common code patterns like brackets, semicolons, function keywords
 */
function containsCodeSnippet(hint: string): boolean {
  const codePatterns = [
    /\{.*\}/,           // Curly braces
    /\(.*\).*\{/,       // Function declarations
    /;$/,               // Ends with semicolon
    /function\s+\w+/,   // Function keyword
    /def\s+\w+/,        // Python def
    /class\s+\w+/,      // Class keyword
    /import\s+/,        // Import statements
    /const\s+\w+\s*=/,  // Variable declarations
    /let\s+\w+\s*=/,
    /var\s+\w+\s*=/,
    /=>/,               // Arrow functions
  ];

  return codePatterns.some(pattern => pattern.test(hint));
}

/**
 * Truncates a hint to max 100 characters
 */
function truncateHint(hint: string, maxLength: number = 100): string {
  if (hint.length <= maxLength) {
    return hint;
  }
  return hint.substring(0, maxLength - 3) + '...';
}

/**
 * Extracts exactly 3 hints from AI response text
 */
function extractHints(responseText: string): string[] {
  // Try to extract bullet points or numbered items
  const lines = responseText.split('\n').filter(line => line.trim());
  const hints: string[] = [];

  for (const line of lines) {
    // Remove bullet points, numbers, and extra whitespace
    const cleaned = line
      .replace(/^[-*•]\s*/, '')
      .replace(/^\d+\.\s*/, '')
      .trim();

    if (cleaned && !containsCodeSnippet(cleaned)) {
      hints.push(truncateHint(cleaned));
      if (hints.length === 3) break;
    }
  }

  // If we don't have 3 hints, add generic ones
  while (hints.length < 3) {
    const genericHints = [
      'Review the problem requirements carefully',
      'Consider edge cases in your solution',
      'Test your code with sample inputs'
    ];
    hints.push(genericHints[hints.length]);
  }

  return hints.slice(0, 3);
}

/**
 * Calculates confidence score based on response quality
 */
function calculateConfidence(responseText: string, hints: string[]): number {
  let confidence = 50; // Base confidence

  // Increase confidence if response is substantial
  if (responseText.length > 100) confidence += 20;
  if (responseText.length > 200) confidence += 10;

  // Increase confidence if all hints are unique and meaningful
  const uniqueHints = new Set(hints);
  if (uniqueHints.size === 3) confidence += 10;

  // Decrease confidence if we had to use generic hints
  const genericHints = [
    'Review the problem requirements carefully',
    'Consider edge cases in your solution',
    'Test your code with sample inputs'
  ];
  const hasGeneric = hints.some(h => genericHints.includes(h));
  if (hasGeneric) confidence -= 30;

  // Ensure confidence is between 0 and 100
  return Math.max(0, Math.min(100, confidence));
}

/**
 * Generates AI hints using Google Gemini API
 */
export async function generateHints(request: HintRequest): Promise<HintResponse> {
  const { code, problemDescription, language } = request;

  // Build the prompt
  const prompt = `You are a helpful coding tutor. A student is working on a ${language} programming problem and needs guidance (NOT the solution).

Problem: ${problemDescription}

Student's current code:
${code}

Provide exactly 3 brief hints to help the student progress. Each hint should:
- Be a single sentence
- Guide thinking, not provide code
- Be under 100 characters
- Focus on approach or concepts

Format as a numbered list.`;

  try {
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!geminiApiKey) {
      // Fallback to generic hints if no AI service configured
      console.warn('GEMINI_API_KEY not configured, using fallback hints');
      return {
        hints: [
          'Break down the problem into smaller steps',
          'Consider what data structures would be most efficient',
          'Think about the algorithm complexity'
        ] as [string, string, string],
        confidence: 30
      };
    }

    // Call Gemini API
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 300,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    // Extract response text from Gemini format
    let responseText = '';
    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      responseText = response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('Unexpected API response format');
    }

    // Extract and validate hints
    const hints = extractHints(responseText);
    const confidence = calculateConfidence(responseText, hints);

    return {
      hints: hints as [string, string, string],
      confidence
    };

  } catch (error) {
    console.error('Error generating hints:', error);

    // Return fallback hints on error
    return {
      hints: [
        'Review the problem requirements step by step',
        'Consider what inputs and outputs are expected',
        'Test your logic with simple examples first'
      ] as [string, string, string],
      confidence: 0
    };
  }
}
