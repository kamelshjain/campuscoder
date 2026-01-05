import axios from 'axios';

export interface QuestionSubmission {
  question_id: string;
  question_title: string;
  question_text: string;
  difficulty_level: string;
  language: string;
  student_code: string;
  test_results: {
    passed: number;
    failed: number;
    total: number;
  };
  passed: boolean;
}

export interface AnalysisRequest {
  test_id: string;
  student_id: string;
  difficulty_level: string;
  questions: QuestionSubmission[];
  total_time_minutes: number;
  score: string;
}

export interface QuestionFeedback {
  question_id: string;
  question_title: string;
  passed: boolean;
  code_quality_score: number;
  efficiency_score: number;
  feedback: string;
  suggestions: string[];
}

export interface AnalysisResult {
  overall_analysis: string;
  overall_score: number;
  strengths: string[];
  improvements: string[];
  tips: string[];
  question_feedback: QuestionFeedback[];
  recommended_focus: string[];
}

/**
 * AI Analysis Service
 * Generates personalized feedback for completed timed tests using Google Gemini API
 */
export class AIAnalysisService {
  private apiKey: string | undefined;
  private apiUrl: string = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
  }

  /**
   * Generate comprehensive analysis for a completed test
   */
  async generateAnalysis(request: AnalysisRequest): Promise<AnalysisResult> {
    try {
      // If AI service is not configured, use fallback analysis
      if (!this.apiKey) {
        console.warn('GEMINI_API_KEY not configured, using fallback analysis');
        return this.generateFallbackAnalysis(request);
      }

      // Build the AI prompt
      const prompt = this.buildAnalysisPrompt(request);

      // Call Gemini API
      const response = await axios.post(
        `${this.apiUrl}?key=${this.apiKey}`,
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
            maxOutputTokens: 2048,
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000 // 30 second timeout
        }
      );

      // Extract and parse response
      let responseText = '';
      if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        responseText = response.data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Unexpected API response format');
      }

      // Parse the AI response
      const analysis = this.parseAIResponse(responseText, request);

      return analysis;

    } catch (error) {
      console.error('Error generating AI analysis:', error);
      // Return fallback analysis on error
      return this.generateFallbackAnalysis(request);
    }
  }

  /**
   * Build the prompt for AI analysis
   */
  private buildAnalysisPrompt(request: AnalysisRequest): string {
    const { difficulty_level, questions, total_time_minutes, score } = request;

    const questionsText = questions.map((q, idx) => `
Question ${idx + 1}: ${q.question_title}
Difficulty: ${q.difficulty_level}
Language: ${q.language}
Status: ${q.passed ? 'PASSED' : 'FAILED'}
Tests Passed: ${q.test_results.passed}/${q.test_results.total}

Student's Code:
\`\`\`${q.language}
${q.student_code.substring(0, 1000)}${q.student_code.length > 1000 ? '...' : ''}
\`\`\`
`).join('\n---\n');

    return `You are an expert coding instructor providing constructive, encouraging feedback to a student who just completed a timed coding test.

Test Details:
- Difficulty Level: ${difficulty_level}
- Overall Score: ${score}
- Time Taken: ${total_time_minutes} minutes
- Questions Attempted: ${questions.length}

${questionsText}

Provide a comprehensive analysis in the following format:

1. OVERALL ASSESSMENT (2-3 encouraging sentences about their performance)

2. STRENGTHS (List exactly 3 specific strengths you observed in their code)
- Strength 1
- Strength 2
- Strength 3

3. IMPROVEMENTS (List exactly 3 areas for improvement with actionable advice)
- Improvement 1
- Improvement 2
- Improvement 3

4. TIPS (Provide exactly 3 concrete tips for writing better solutions)
- Tip 1
- Tip 2
- Tip 3

5. QUESTION FEEDBACK (For each question, provide):
Question ${questions.map((q, i) => i + 1).join(', ')}:
- Code Quality Score: [0-100]
- Efficiency Score: [0-100]
- Feedback: [2-3 sentences]
- Suggestions: [2 specific suggestions]

6. RECOMMENDED FOCUS (List 2-3 topics to focus on next)

Be encouraging but honest. Focus on learning and growth. Keep feedback specific and actionable.`;
  }

  /**
   * Parse AI response into structured analysis
   */
  private parseAIResponse(responseText: string, request: AnalysisRequest): AnalysisResult {
    try {
      // Extract sections from the response
      const overallAnalysis = this.extractSection(responseText, 'OVERALL ASSESSMENT', 'STRENGTHS') ||
        'Good effort on completing the test! Keep practicing to improve your skills.';

      const strengths = this.extractList(responseText, 'STRENGTHS', 'IMPROVEMENTS', 3);
      const improvements = this.extractList(responseText, 'IMPROVEMENTS', 'TIPS', 3);
      const tips = this.extractList(responseText, 'TIPS', 'QUESTION FEEDBACK', 3);
      const recommendedFocus = this.extractList(responseText, 'RECOMMENDED FOCUS', null, 3);

      // Generate question feedback
      const questionFeedback = this.generateQuestionFeedback(responseText, request.questions);

      // Calculate overall score
      const overallScore = this.calculateOverallScore(request.questions);

      return {
        overall_analysis: overallAnalysis.trim(),
        overall_score: overallScore,
        strengths: strengths.length > 0 ? strengths : this.getDefaultStrengths(),
        improvements: improvements.length > 0 ? improvements : this.getDefaultImprovements(),
        tips: tips.length > 0 ? tips : this.getDefaultTips(),
        question_feedback: questionFeedback,
        recommended_focus: recommendedFocus.length > 0 ? recommendedFocus : this.getDefaultFocus(request.difficulty_level)
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return this.generateFallbackAnalysis(request);
    }
  }

  /**
   * Extract a section from the AI response
   */
  private extractSection(text: string, startMarker: string, endMarker: string): string {
    const startIndex = text.indexOf(startMarker);
    if (startIndex === -1) return '';

    const contentStart = startIndex + startMarker.length;
    const endIndex = endMarker ? text.indexOf(endMarker, contentStart) : text.length;

    if (endIndex === -1) return text.substring(contentStart).trim();

    return text.substring(contentStart, endIndex).trim();
  }

  /**
   * Extract a list from the AI response
   */
  private extractList(text: string, startMarker: string, endMarker: string | null, count: number): string[] {
    const section = this.extractSection(text, startMarker, endMarker || '');
    const lines = section.split('\n').filter(line => line.trim());

    const items: string[] = [];
    for (const line of lines) {
      const cleaned = line
        .replace(/^[-*•]\s*/, '')
        .replace(/^\d+\.\s*/, '')
        .trim();

      if (cleaned && cleaned.length > 10) {
        items.push(cleaned);
        if (items.length >= count) break;
      }
    }

    return items;
  }

  /**
   * Generate question-specific feedback
   */
  private generateQuestionFeedback(responseText: string, questions: QuestionSubmission[]): QuestionFeedback[] {
    return questions.map((q, idx) => {
      // Try to extract feedback for this question from AI response
      const questionSection = this.extractSection(responseText, `Question ${idx + 1}`, `Question ${idx + 2}`);

      // Extract scores
      const codeQualityMatch = questionSection.match(/Code Quality Score:\s*(\d+)/i);
      const efficiencyMatch = questionSection.match(/Efficiency Score:\s*(\d+)/i);

      const codeQualityScore = codeQualityMatch ? parseInt(codeQualityMatch[1]) : this.estimateCodeQuality(q);
      const efficiencyScore = efficiencyMatch ? parseInt(efficiencyMatch[1]) : this.estimateEfficiency(q);

      // Extract feedback and suggestions
      const feedbackMatch = questionSection.match(/Feedback:\s*(.+?)(?=Suggestions:|$)/s);
      const feedback = feedbackMatch ? feedbackMatch[1].trim() : this.generateDefaultFeedback(q);

      const suggestions = this.extractList(questionSection, 'Suggestions:', null, 2);

      return {
        question_id: q.question_id,
        question_title: q.question_title,
        passed: q.passed,
        code_quality_score: codeQualityScore,
        efficiency_score: efficiencyScore,
        feedback: feedback.substring(0, 300),
        suggestions: suggestions.length > 0 ? suggestions : this.generateDefaultSuggestions(q)
      };
    });
  }

  /**
   * Calculate overall score based on question results
   */
  private calculateOverallScore(questions: QuestionSubmission[]): number {
    if (questions.length === 0) return 0;

    const passedCount = questions.filter(q => q.passed).length;
    const baseScore = (passedCount / questions.length) * 100;

    // Adjust based on test pass rates
    const avgPassRate = questions.reduce((sum, q) =>
      sum + (q.test_results.passed / q.test_results.total), 0) / questions.length;

    return Math.round(baseScore * 0.7 + avgPassRate * 100 * 0.3);
  }

  /**
   * Estimate code quality score
   */
  private estimateCodeQuality(question: QuestionSubmission): number {
    const code = question.student_code;
    let score = 50;

    // Passed all tests
    if (question.passed) score += 30;

    // Has comments
    if (code.includes('//') || code.includes('#') || code.includes('/*')) score += 10;

    // Reasonable length (not too short or too long)
    if (code.length > 50 && code.length < 500) score += 10;

    return Math.min(100, score);
  }

  /**
   * Estimate efficiency score
   */
  private estimateEfficiency(question: QuestionSubmission): number {
    const code = question.student_code;
    let score = 60;

    // Passed all tests
    if (question.passed) score += 20;

    // Check for nested loops (potential O(n²))
    const nestedLoops = (code.match(/for|while/g) || []).length;
    if (nestedLoops > 2) score -= 20;

    // Check for built-in methods (usually efficient)
    if (code.includes('.map') || code.includes('.filter') || code.includes('.reduce')) score += 10;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate default feedback for a question
   */
  private generateDefaultFeedback(question: QuestionSubmission): string {
    if (question.passed) {
      return `Great job! Your solution passed all test cases. Your code demonstrates a good understanding of ${question.language} and problem-solving.`;
    } else {
      const passRate = (question.test_results.passed / question.test_results.total * 100).toFixed(0);
      return `Your solution passed ${passRate}% of test cases. Review the failed tests to identify edge cases or logic errors. Keep practicing!`;
    }
  }

  /**
   * Generate default suggestions
   */
  private generateDefaultSuggestions(question: QuestionSubmission): string[] {
    if (question.passed) {
      return [
        'Consider optimizing time complexity if possible',
        'Add comments to explain complex logic'
      ];
    } else {
      return [
        'Test your code with edge cases (empty input, negative numbers, etc.)',
        'Review the problem requirements carefully'
      ];
    }
  }

  /**
   * Get default strengths
   */
  private getDefaultStrengths(): string[] {
    return [
      'Completed the test within the time limit',
      'Demonstrated problem-solving ability',
      'Attempted all questions'
    ];
  }

  /**
   * Get default improvements
   */
  private getDefaultImprovements(): string[] {
    return [
      'Focus on edge case handling',
      'Practice more problems at this difficulty level',
      'Review algorithm time complexity'
    ];
  }

  /**
   * Get default tips
   */
  private getDefaultTips(): string[] {
    return [
      'Always test your code with sample inputs before submitting',
      'Break down complex problems into smaller steps',
      'Review common algorithms and data structures'
    ];
  }

  /**
   * Get default focus areas based on difficulty
   */
  private getDefaultFocus(difficulty: string): string[] {
    const focusMap: Record<string, string[]> = {
      easy: ['Basic syntax and logic', 'Input/output handling', 'Simple algorithms'],
      medium: ['Algorithm efficiency', 'Data structures', 'Edge case handling'],
      hard: ['Advanced algorithms', 'Optimization techniques', 'Complex problem-solving']
    };

    return focusMap[difficulty] || focusMap.medium;
  }

  /**
   * Generate fallback analysis when AI is unavailable
   */
  private generateFallbackAnalysis(request: AnalysisRequest): AnalysisResult {
    const passedCount = request.questions.filter(q => q.passed).length;
    const totalQuestions = request.questions.length;
    const passRate = (passedCount / totalQuestions * 100).toFixed(0);

    return {
      overall_analysis: `You completed ${passedCount} out of ${totalQuestions} questions successfully (${passRate}%). ${passedCount === totalQuestions
          ? 'Excellent work! You demonstrated strong problem-solving skills.'
          : 'Keep practicing to improve your skills. Focus on understanding the problem requirements and testing edge cases.'
        }`,
      overall_score: this.calculateOverallScore(request.questions),
      strengths: this.getDefaultStrengths(),
      improvements: this.getDefaultImprovements(),
      tips: this.getDefaultTips(),
      question_feedback: request.questions.map(q => ({
        question_id: q.question_id,
        question_title: q.question_title,
        passed: q.passed,
        code_quality_score: this.estimateCodeQuality(q),
        efficiency_score: this.estimateEfficiency(q),
        feedback: this.generateDefaultFeedback(q),
        suggestions: this.generateDefaultSuggestions(q)
      })),
      recommended_focus: this.getDefaultFocus(request.difficulty_level)
    };
  }
}

// Export singleton instance
export const aiAnalysisService = new AIAnalysisService();
