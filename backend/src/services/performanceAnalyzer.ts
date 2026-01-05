/**
 * Performance Analyzer Service
 * Analyzes code quality and efficiency for student submissions
 */

export interface CodeMetrics {
  linesOfCode: number;
  hasComments: boolean;
  hasFunctions: boolean;
  complexity: number;
  readability: number;
}

export interface PerformanceMetrics {
  codeQuality: number;
  efficiency: number;
  bestPractices: number;
  overall: number;
}

export class PerformanceAnalyzer {
  /**
   * Analyze code and return quality metrics
   */
  analyzeCode(code: string, language: string, passed: boolean): PerformanceMetrics {
    const metrics = this.extractCodeMetrics(code, language);
    
    const codeQuality = this.calculateCodeQuality(metrics, passed);
    const efficiency = this.calculateEfficiency(code, language, passed);
    const bestPractices = this.calculateBestPractices(code, language);
    const overall = Math.round((codeQuality + efficiency + bestPractices) / 3);

    return {
      codeQuality,
      efficiency,
      bestPractices,
      overall
    };
  }

  /**
   * Extract basic code metrics
   */
  private extractCodeMetrics(code: string, language: string): CodeMetrics {
    const lines = code.split('\n').filter(line => line.trim());
    const linesOfCode = lines.length;

    // Check for comments
    const commentPatterns: Record<string, RegExp[]> = {
      javascript: [/\/\//, /\/\*/, /\*\//],
      python: [/#/, /'''/, /"""/],
      java: [/\/\//, /\/\*/, /\*\//],
      cpp: [/\/\//, /\/\*/, /\*\//],
      c: [/\/\//, /\/\*/, /\*\//]
    };

    const patterns = commentPatterns[language.toLowerCase()] || commentPatterns.javascript;
    const hasComments = patterns.some(pattern => pattern.test(code));

    // Check for functions
    const functionPatterns: Record<string, RegExp[]> = {
      javascript: [/function\s+\w+/, /=>\s*{/, /const\s+\w+\s*=\s*\(/],
      python: [/def\s+\w+/],
      java: [/public\s+\w+\s+\w+\s*\(/, /private\s+\w+\s+\w+\s*\(/],
      cpp: [/\w+\s+\w+\s*\([^)]*\)\s*{/],
      c: [/\w+\s+\w+\s*\([^)]*\)\s*{/]
    };

    const funcPatterns = functionPatterns[language.toLowerCase()] || functionPatterns.javascript;
    const hasFunctions = funcPatterns.some(pattern => pattern.test(code));

    // Estimate complexity (count loops and conditionals)
    const complexityIndicators = (code.match(/for|while|if|switch|case/g) || []).length;
    const complexity = Math.min(10, complexityIndicators);

    // Estimate readability (based on line length and spacing)
    const avgLineLength = code.length / Math.max(1, linesOfCode);
    const readability = avgLineLength < 80 ? 10 : Math.max(0, 10 - (avgLineLength - 80) / 10);

    return {
      linesOfCode,
      hasComments,
      hasFunctions,
      complexity,
      readability
    };
  }

  /**
   * Calculate code quality score (0-100)
   */
  private calculateCodeQuality(metrics: CodeMetrics, passed: boolean): number {
    let score = 40; // Base score

    // Passed tests
    if (passed) score += 30;

    // Has comments
    if (metrics.hasComments) score += 10;

    // Has functions (good structure)
    if (metrics.hasFunctions) score += 10;

    // Reasonable length
    if (metrics.linesOfCode > 5 && metrics.linesOfCode < 100) score += 5;

    // Good readability
    score += Math.round(metrics.readability * 0.5);

    return Math.min(100, Math.max(0, score));
  }

  /**
   * Calculate efficiency score (0-100)
   */
  private calculateEfficiency(code: string, language: string, passed: boolean): number {
    let score = 50; // Base score

    // Passed tests
    if (passed) score += 20;

    // Check for nested loops (potential O(n²) or worse)
    const loopCount = (code.match(/for|while/g) || []).length;
    if (loopCount > 3) {
      score -= 20;
    } else if (loopCount > 1) {
      // Check if loops are nested
      const nestedLoops = this.hasNestedLoops(code);
      if (nestedLoops) score -= 15;
    }

    // Check for efficient built-in methods
    const efficientMethods = [
      '.map', '.filter', '.reduce', '.find', '.some', '.every',
      'set(', 'dict(', 'HashMap', 'HashSet'
    ];
    const usesEfficientMethods = efficientMethods.some(method => code.includes(method));
    if (usesEfficientMethods) score += 15;

    // Check for unnecessary operations
    if (code.includes('sort') && code.includes('reverse')) score -= 5;

    // Check for string concatenation in loops (inefficient)
    if (this.hasStringConcatInLoop(code)) score -= 10;

    return Math.min(100, Math.max(0, score));
  }

  /**
   * Calculate best practices score (0-100)
   */
  private calculateBestPractices(code: string, language: string): number {
    let score = 60; // Base score

    // Variable naming (check for descriptive names)
    const hasDescriptiveNames = this.hasDescriptiveVariableNames(code);
    if (hasDescriptiveNames) score += 10;

    // Consistent indentation
    const hasConsistentIndentation = this.hasConsistentIndentation(code);
    if (hasConsistentIndentation) score += 10;

    // No magic numbers
    const hasMagicNumbers = /\b\d{2,}\b/.test(code);
    if (!hasMagicNumbers) score += 5;

    // Error handling
    const hasErrorHandling = /try|catch|except|throw|raise/.test(code);
    if (hasErrorHandling) score += 10;

    // Input validation
    const hasInputValidation = /if.*null|if.*undefined|if.*None|if.*empty/.test(code);
    if (hasInputValidation) score += 5;

    return Math.min(100, Math.max(0, score));
  }

  /**
   * Check if code has nested loops
   */
  private hasNestedLoops(code: string): boolean {
    const lines = code.split('\n');
    let loopDepth = 0;
    let maxDepth = 0;

    for (const line of lines) {
      if (/for|while/.test(line)) {
        loopDepth++;
        maxDepth = Math.max(maxDepth, loopDepth);
      }
      if (line.includes('}') || line.trim().startsWith('return')) {
        loopDepth = Math.max(0, loopDepth - 1);
      }
    }

    return maxDepth > 1;
  }

  /**
   * Check if code has string concatenation in loops
   */
  private hasStringConcatInLoop(code: string): boolean {
    const lines = code.split('\n');
    let inLoop = false;

    for (const line of lines) {
      if (/for|while/.test(line)) {
        inLoop = true;
      }
      if (inLoop && /\+=.*['"]|=.*\+.*['"]/.test(line)) {
        return true;
      }
      if (line.includes('}')) {
        inLoop = false;
      }
    }

    return false;
  }

  /**
   * Check if code has descriptive variable names
   */
  private hasDescriptiveVariableNames(code: string): boolean {
    // Look for variable declarations
    const varPattern = /(?:const|let|var|int|String|double|float)\s+([a-zA-Z_]\w*)/g;
    const matches = code.matchAll(varPattern);
    
    let descriptiveCount = 0;
    let totalCount = 0;

    for (const match of matches) {
      const varName = match[1];
      totalCount++;
      
      // Consider descriptive if length > 2 and not all lowercase single letter
      if (varName.length > 2 && !/^[a-z]$/.test(varName)) {
        descriptiveCount++;
      }
    }

    return totalCount === 0 || descriptiveCount / totalCount > 0.5;
  }

  /**
   * Check if code has consistent indentation
   */
  private hasConsistentIndentation(code: string): boolean {
    const lines = code.split('\n').filter(line => line.trim());
    if (lines.length < 3) return true;

    // Check if using spaces or tabs consistently
    const spacedLines = lines.filter(line => line.startsWith(' '));
    const tabbedLines = lines.filter(line => line.startsWith('\t'));

    // Should use one or the other, not both
    return spacedLines.length === 0 || tabbedLines.length === 0;
  }

  /**
   * Get performance insights based on metrics
   */
  getPerformanceInsights(metrics: PerformanceMetrics): string[] {
    const insights: string[] = [];

    if (metrics.codeQuality < 60) {
      insights.push('Focus on code organization and structure');
    }
    if (metrics.efficiency < 60) {
      insights.push('Consider optimizing algorithm complexity');
    }
    if (metrics.bestPractices < 60) {
      insights.push('Review coding best practices and conventions');
    }
    if (metrics.overall >= 80) {
      insights.push('Excellent code quality! Keep up the good work');
    }

    return insights;
  }

  /**
   * Compare performance across multiple submissions
   */
  comparePerformance(
    current: PerformanceMetrics,
    previous: PerformanceMetrics[]
  ): { improved: boolean; change: number; insights: string[] } {
    if (previous.length === 0) {
      return {
        improved: false,
        change: 0,
        insights: ['This is your first submission']
      };
    }

    const avgPrevious = previous.reduce((sum, p) => sum + p.overall, 0) / previous.length;
    const change = current.overall - avgPrevious;
    const improved = change > 0;

    const insights: string[] = [];
    if (improved) {
      insights.push(`Your code quality improved by ${Math.abs(change).toFixed(0)}%`);
    } else if (change < 0) {
      insights.push(`Your code quality decreased by ${Math.abs(change).toFixed(0)}%`);
    } else {
      insights.push('Your code quality is consistent with previous submissions');
    }

    // Specific improvements
    if (current.codeQuality > avgPrevious + 10) {
      insights.push('Great improvement in code organization');
    }
    if (current.efficiency > avgPrevious + 10) {
      insights.push('Significant improvement in algorithm efficiency');
    }
    if (current.bestPractices > avgPrevious + 10) {
      insights.push('Better adherence to best practices');
    }

    return { improved, change, insights };
  }
}

// Export singleton instance
export const performanceAnalyzer = new PerformanceAnalyzer();
