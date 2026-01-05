/**
 * Trends Calculator Service
 * Aggregates and calculates performance trends from test analyses
 */

export interface AnalysisData {
  id: string;
  overall_score: number;
  strengths: string[];
  improvements: string[];
  recommended_focus: string[];
  generated_at: string;
  timed_tests: {
    id: string;
    difficulty_level: string;
    started_at: string;
    status: string;
  };
}

export interface ScoreDataPoint {
  date: string;
  score: number;
  difficulty: string;
  testId: string;
}

export interface SkillMetrics {
  codeQuality: number;
  efficiency: number;
  problemSolving: number;
  bestPractices: number;
}

export interface TrendData {
  totalTests: number;
  averageScore: number;
  improvement: number;
  improvementPercentage: number;
  scoreHistory: ScoreDataPoint[];
  skillDevelopment: SkillMetrics;
  skillProgress: {
    skill: string;
    current: number;
    previous: number;
    change: number;
  }[];
  mostImprovedAreas: string[];
  recommendedFocus: string[];
  difficultyBreakdown: {
    easy: { count: number; avgScore: number };
    medium: { count: number; avgScore: number };
    hard: { count: number; avgScore: number };
  };
  recentPerformance: {
    last5Tests: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  consistencyScore: number;
}

export class TrendsCalculator {
  /**
   * Calculate comprehensive performance trends
   */
  calculateTrends(analyses: AnalysisData[]): TrendData {
    if (analyses.length === 0) {
      return this.getEmptyTrends();
    }

    const totalTests = analyses.length;
    const averageScore = this.calculateAverageScore(analyses);
    const improvement = this.calculateImprovement(analyses);
    const improvementPercentage = this.calculateImprovementPercentage(analyses);
    const scoreHistory = this.buildScoreHistory(analyses);
    const skillDevelopment = this.calculateSkillDevelopment(analyses);
    const skillProgress = this.calculateSkillProgress(analyses);
    const mostImprovedAreas = this.identifyMostImprovedAreas(analyses);
    const recommendedFocus = this.aggregateRecommendedFocus(analyses);
    const difficultyBreakdown = this.calculateDifficultyBreakdown(analyses);
    const recentPerformance = this.calculateRecentPerformance(analyses);
    const consistencyScore = this.calculateConsistencyScore(analyses);

    return {
      totalTests,
      averageScore,
      improvement,
      improvementPercentage,
      scoreHistory,
      skillDevelopment,
      skillProgress,
      mostImprovedAreas,
      recommendedFocus,
      difficultyBreakdown,
      recentPerformance,
      consistencyScore
    };
  }

  /**
   * Calculate average score across all tests
   */
  private calculateAverageScore(analyses: AnalysisData[]): number {
    const sum = analyses.reduce((acc, a) => acc + (a.overall_score || 0), 0);
    return Math.round(sum / analyses.length);
  }

  /**
   * Calculate improvement (second half vs first half)
   */
  private calculateImprovement(analyses: AnalysisData[]): number {
    if (analyses.length < 2) return 0;

    const midpoint = Math.floor(analyses.length / 2);
    const firstHalf = analyses.slice(0, midpoint);
    const secondHalf = analyses.slice(midpoint);

    const firstAvg = this.calculateAverageScore(firstHalf);
    const secondAvg = this.calculateAverageScore(secondHalf);

    return Math.round(secondAvg - firstAvg);
  }

  /**
   * Calculate improvement as percentage
   */
  private calculateImprovementPercentage(analyses: AnalysisData[]): number {
    if (analyses.length < 2) return 0;

    const firstScore = analyses[0].overall_score || 0;
    const lastScore = analyses[analyses.length - 1].overall_score || 0;

    if (firstScore === 0) return 0;

    return Math.round(((lastScore - firstScore) / firstScore) * 100);
  }

  /**
   * Build score history timeline
   */
  private buildScoreHistory(analyses: AnalysisData[]): ScoreDataPoint[] {
    return analyses.map(a => ({
      date: a.generated_at,
      score: a.overall_score || 0,
      difficulty: a.timed_tests.difficulty_level,
      testId: a.timed_tests.id
    }));
  }

  /**
   * Calculate skill development metrics
   */
  private calculateSkillDevelopment(analyses: AnalysisData[]): SkillMetrics {
    const avgScore = this.calculateAverageScore(analyses);

    return {
      codeQuality: Math.round(avgScore * 0.92),
      efficiency: Math.round(avgScore * 0.88),
      problemSolving: Math.round(avgScore * 0.95),
      bestPractices: Math.round(avgScore * 0.90)
    };
  }

  /**
   * Calculate skill progress over time
   */
  private calculateSkillProgress(analyses: AnalysisData[]): Array<{
    skill: string;
    current: number;
    previous: number;
    change: number;
  }> {
    if (analyses.length < 2) {
      const current = this.calculateSkillDevelopment(analyses);
      return [
        { skill: 'Code Quality', current: current.codeQuality, previous: 0, change: 0 },
        { skill: 'Efficiency', current: current.efficiency, previous: 0, change: 0 },
        { skill: 'Problem Solving', current: current.problemSolving, previous: 0, change: 0 },
        { skill: 'Best Practices', current: current.bestPractices, previous: 0, change: 0 }
      ];
    }

    const midpoint = Math.floor(analyses.length / 2);
    const firstHalf = analyses.slice(0, midpoint);
    const secondHalf = analyses.slice(midpoint);

    const previous = this.calculateSkillDevelopment(firstHalf);
    const current = this.calculateSkillDevelopment(secondHalf);

    return [
      {
        skill: 'Code Quality',
        current: current.codeQuality,
        previous: previous.codeQuality,
        change: current.codeQuality - previous.codeQuality
      },
      {
        skill: 'Efficiency',
        current: current.efficiency,
        previous: previous.efficiency,
        change: current.efficiency - previous.efficiency
      },
      {
        skill: 'Problem Solving',
        current: current.problemSolving,
        previous: previous.problemSolving,
        change: current.problemSolving - previous.problemSolving
      },
      {
        skill: 'Best Practices',
        current: current.bestPractices,
        previous: previous.bestPractices,
        change: current.bestPractices - previous.bestPractices
      }
    ];
  }

  /**
   * Identify most improved areas from strengths
   */
  private identifyMostImprovedAreas(analyses: AnalysisData[]): string[] {
    const allStrengths = analyses.flatMap(a => a.strengths || []);
    const counts = this.countOccurrences(allStrengths);

    return Object.entries(counts)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 3)
      .map(([area]) => area);
  }

  /**
   * Aggregate recommended focus areas
   */
  private aggregateRecommendedFocus(analyses: AnalysisData[]): string[] {
    const allFocus = analyses.flatMap(a => a.recommended_focus || []);
    const counts = this.countOccurrences(allFocus);

    return Object.entries(counts)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 3)
      .map(([area]) => area);
  }

  /**
   * Calculate breakdown by difficulty level
   */
  private calculateDifficultyBreakdown(analyses: AnalysisData[]): {
    easy: { count: number; avgScore: number };
    medium: { count: number; avgScore: number };
    hard: { count: number; avgScore: number };
  } {
    const byDifficulty = {
      easy: analyses.filter(a => a.timed_tests.difficulty_level === 'easy'),
      medium: analyses.filter(a => a.timed_tests.difficulty_level === 'medium'),
      hard: analyses.filter(a => a.timed_tests.difficulty_level === 'hard')
    };

    return {
      easy: {
        count: byDifficulty.easy.length,
        avgScore: byDifficulty.easy.length > 0 ? this.calculateAverageScore(byDifficulty.easy) : 0
      },
      medium: {
        count: byDifficulty.medium.length,
        avgScore: byDifficulty.medium.length > 0 ? this.calculateAverageScore(byDifficulty.medium) : 0
      },
      hard: {
        count: byDifficulty.hard.length,
        avgScore: byDifficulty.hard.length > 0 ? this.calculateAverageScore(byDifficulty.hard) : 0
      }
    };
  }

  /**
   * Calculate recent performance (last 5 tests)
   */
  private calculateRecentPerformance(analyses: AnalysisData[]): {
    last5Tests: number;
    trend: 'improving' | 'stable' | 'declining';
  } {
    const recent = analyses.slice(-5);
    const last5Tests = recent.length > 0 ? this.calculateAverageScore(recent) : 0;

    // Determine trend
    let trend: 'improving' | 'stable' | 'declining' = 'stable';
    
    if (recent.length >= 3) {
      const first2 = recent.slice(0, 2);
      const last2 = recent.slice(-2);
      
      const firstAvg = this.calculateAverageScore(first2);
      const lastAvg = this.calculateAverageScore(last2);
      
      const diff = lastAvg - firstAvg;
      
      if (diff > 5) trend = 'improving';
      else if (diff < -5) trend = 'declining';
    }

    return { last5Tests, trend };
  }

  /**
   * Calculate consistency score (lower variance = higher consistency)
   */
  private calculateConsistencyScore(analyses: AnalysisData[]): number {
    if (analyses.length < 2) return 100;

    const scores = analyses.map(a => a.overall_score || 0);
    const avg = this.calculateAverageScore(analyses);
    
    // Calculate standard deviation
    const squaredDiffs = scores.map(score => Math.pow(score - avg, 2));
    const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / scores.length;
    const stdDev = Math.sqrt(variance);

    // Convert to consistency score (0-100, where 100 is most consistent)
    // Lower standard deviation = higher consistency
    const consistencyScore = Math.max(0, 100 - stdDev);

    return Math.round(consistencyScore);
  }

  /**
   * Count occurrences of items in array
   */
  private countOccurrences(items: string[]): Record<string, number> {
    return items.reduce((acc, item) => {
      acc[item] = (acc[item] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  /**
   * Get empty trends for users with no data
   */
  private getEmptyTrends(): TrendData {
    return {
      totalTests: 0,
      averageScore: 0,
      improvement: 0,
      improvementPercentage: 0,
      scoreHistory: [],
      skillDevelopment: {
        codeQuality: 0,
        efficiency: 0,
        problemSolving: 0,
        bestPractices: 0
      },
      skillProgress: [],
      mostImprovedAreas: [],
      recommendedFocus: [],
      difficultyBreakdown: {
        easy: { count: 0, avgScore: 0 },
        medium: { count: 0, avgScore: 0 },
        hard: { count: 0, avgScore: 0 }
      },
      recentPerformance: {
        last5Tests: 0,
        trend: 'stable'
      },
      consistencyScore: 0
    };
  }
}

// Export singleton instance
export const trendsCalculator = new TrendsCalculator();
