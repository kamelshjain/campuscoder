import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const rm = promisify(fs.rm);

interface Submission {
  id: string;
  student_id: string;
  code: string;
}

interface PlagiarismComparison {
  submission1_id: string;
  submission2_id: string;
  student1_id: string;
  student2_id: string;
  similarity: number;
}

export class JPlagService {
  private jplagUrl: string;
  private tempDir: string;

  constructor() {
    this.jplagUrl = process.env.JPLAG_SERVICE_URL || 'http://localhost:8080';
    this.tempDir = path.join(__dirname, '../../temp');
  }

  /**
   * Analyze submissions for plagiarism using JPlag
   */
  async analyzeSubmissions(
    submissions: Submission[],
    language: string
  ): Promise<PlagiarismComparison[]> {
    if (submissions.length < 2) {
      return [];
    }

    try {
      // For now, we'll implement a simple similarity comparison
      // In production, this would call JPlag service
      const comparisons: PlagiarismComparison[] = [];

      // Compare each pair of submissions
      for (let i = 0; i < submissions.length; i++) {
        for (let j = i + 1; j < submissions.length; j++) {
          const similarity = this.calculateSimilarity(
            submissions[i].code,
            submissions[j].code
          );

          comparisons.push({
            submission1_id: submissions[i].id,
            submission2_id: submissions[j].id,
            student1_id: submissions[i].student_id,
            student2_id: submissions[j].student_id,
            similarity: Math.round(similarity * 100) // Convert to percentage
          });
        }
      }

      return comparisons;
    } catch (error) {
      console.error('Error analyzing submissions:', error);
      throw new Error('Failed to analyze submissions for plagiarism');
    }
  }

  /**
   * Calculate similarity between two code strings
   * This is a simplified implementation using token-based comparison
   * In production, JPlag would provide more sophisticated analysis
   */
  private calculateSimilarity(code1: string, code2: string): number {
    // Normalize code by removing whitespace and comments
    const normalized1 = this.normalizeCode(code1);
    const normalized2 = this.normalizeCode(code2);

    // If codes are identical after normalization, return 100% similarity
    if (normalized1 === normalized2) {
      return 1.0;
    }

    // Tokenize the code
    const tokens1 = this.tokenize(normalized1);
    const tokens2 = this.tokenize(normalized2);

    // Calculate Jaccard similarity
    const set1 = new Set(tokens1);
    const set2 = new Set(tokens2);

    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);

    if (union.size === 0) {
      return 0;
    }

    // Also consider sequence similarity
    const sequenceSimilarity = this.calculateSequenceSimilarity(tokens1, tokens2);
    
    // Combine Jaccard and sequence similarity
    const jaccardSimilarity = intersection.size / union.size;
    return (jaccardSimilarity * 0.5) + (sequenceSimilarity * 0.5);
  }

  /**
   * Normalize code by removing comments and extra whitespace
   */
  private normalizeCode(code: string): string {
    // Remove single-line comments (// and #)
    let normalized = code.replace(/\/\/.*$/gm, '');
    normalized = normalized.replace(/#.*$/gm, '');
    
    // Remove multi-line comments (/* */)
    normalized = normalized.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // Remove extra whitespace
    normalized = normalized.replace(/\s+/g, ' ');
    
    return normalized.trim().toLowerCase();
  }

  /**
   * Tokenize code into meaningful tokens
   */
  private tokenize(code: string): string[] {
    // Split by common delimiters and operators
    const tokens = code.split(/[\s\(\)\{\}\[\];,\.=\+\-\*\/\<\>\!\&\|\%]+/);
    return tokens.filter(token => token.length > 0);
  }

  /**
   * Calculate sequence similarity using longest common subsequence
   */
  private calculateSequenceSimilarity(tokens1: string[], tokens2: string[]): number {
    const lcsLength = this.longestCommonSubsequence(tokens1, tokens2);
    const maxLength = Math.max(tokens1.length, tokens2.length);
    
    if (maxLength === 0) {
      return 0;
    }
    
    return lcsLength / maxLength;
  }

  /**
   * Calculate longest common subsequence length
   */
  private longestCommonSubsequence(arr1: string[], arr2: string[]): number {
    const m = arr1.length;
    const n = arr2.length;
    const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (arr1[i - 1] === arr2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  /**
   * Prepare submission files for JPlag analysis
   * This would be used when integrating with actual JPlag service
   */
  private async prepareSubmissionFiles(
    submissions: Submission[],
    language: string
  ): Promise<string> {
    const timestamp = Date.now();
    const submissionDir = path.join(this.tempDir, `submissions_${timestamp}`);

    // Create directory structure
    await mkdir(submissionDir, { recursive: true });

    // Write each submission to a file
    for (const submission of submissions) {
      const studentDir = path.join(submissionDir, submission.student_id);
      await mkdir(studentDir, { recursive: true });

      const extension = this.getFileExtension(language);
      const filePath = path.join(studentDir, `submission.${extension}`);
      await writeFile(filePath, submission.code);
    }

    return submissionDir;
  }

  /**
   * Get file extension based on language
   */
  private getFileExtension(language: string): string {
    const extensions: { [key: string]: string } = {
      'javascript': 'js',
      'python': 'py',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c'
    };

    return extensions[language.toLowerCase()] || 'txt';
  }

  /**
   * Clean up temporary files
   */
  private async cleanup(dirPath: string): Promise<void> {
    try {
      await rm(dirPath, { recursive: true, force: true });
    } catch (error) {
      console.error('Error cleaning up temporary files:', error);
    }
  }
}
