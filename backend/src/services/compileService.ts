import { Judge0Service } from './judge0Service';

const judge0Service = new Judge0Service();

export interface CompileResult {
  success: boolean;
  message: string;
  error?: string;
  compilationTime?: string;
}

/**
 * Compile Service
 * Handles syntax checking without execution
 */
export class CompileService {
  /**
   * Check code syntax without running it
   * @param code - Source code to compile
   * @param language - Programming language
   * @returns Compilation result
   */
  async checkSyntax(code: string, language: string): Promise<CompileResult> {
    try {
      // Validate inputs
      if (!code || !code.trim()) {
        return {
          success: false,
          message: 'Code cannot be empty',
          error: 'Please write some code before compiling'
        };
      }

      // Use Judge0 to compile without running
      // We pass empty input to avoid execution
      const result = await judge0Service.executeCode(code, language, '');

      // Check compilation status
      if (result.status === 'Compilation Error' || result.error) {
        return {
          success: false,
          message: 'Compilation failed',
          error: result.error || result.stderr || 'Unknown compilation error',
          compilationTime: result.time
        };
      }

      if (result.stderr && result.stderr.trim()) {
        return {
          success: false,
          message: 'Compilation failed',
          error: result.stderr,
          compilationTime: result.time
        };
      }

      // Successful compilation
      return {
        success: true,
        message: 'Code compiled successfully! ✓',
        compilationTime: result.time
      };
    } catch (error) {
      console.error('Compilation error:', error);
      return {
        success: false,
        message: 'Compilation check failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Quick syntax validation for common errors
   * Provides instant feedback without API call
   */
  quickValidate(code: string, language: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!code || !code.trim()) {
      errors.push('Code is empty');
      return { valid: false, errors };
    }

    // Language-specific quick checks
    switch (language.toLowerCase()) {
      case 'java':
        this.validateJava(code, errors);
        break;
      case 'python':
        this.validatePython(code, errors);
        break;
      case 'javascript':
      case 'nodejs':
        this.validateJavaScript(code, errors);
        break;
      case 'cpp':
      case 'c++':
        this.validateCpp(code, errors);
        break;
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private validateJava(code: string, errors: string[]): void {
    // Check for class definition
    if (!code.includes('class ')) {
      errors.push('Missing class definition');
    }

    // Check for balanced braces
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push(`Unbalanced braces: ${openBraces} opening, ${closeBraces} closing`);
    }

    // Check for balanced parentheses
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push(`Unbalanced parentheses: ${openParens} opening, ${closeParens} closing`);
    }

    // Check for semicolons in statements (basic check)
    const lines = code.split('\n');
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed && 
          !trimmed.startsWith('//') && 
          !trimmed.startsWith('/*') &&
          !trimmed.startsWith('*') &&
          !trimmed.endsWith('{') &&
          !trimmed.endsWith('}') &&
          !trimmed.endsWith(';') &&
          trimmed.length > 10 &&
          !trimmed.includes('class ') &&
          !trimmed.includes('public ') &&
          !trimmed.includes('private ') &&
          !trimmed.includes('if ') &&
          !trimmed.includes('for ') &&
          !trimmed.includes('while ')) {
        errors.push(`Line ${idx + 1} might be missing a semicolon`);
      }
    });
  }

  private validatePython(code: string, errors: string[]): void {
    // Check for balanced parentheses
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push(`Unbalanced parentheses: ${openParens} opening, ${closeParens} closing`);
    }

    // Check for balanced brackets
    const openBrackets = (code.match(/\[/g) || []).length;
    const closeBrackets = (code.match(/\]/g) || []).length;
    if (openBrackets !== closeBrackets) {
      errors.push(`Unbalanced brackets: ${openBrackets} opening, ${closeBrackets} closing`);
    }

    // Check indentation (basic)
    const lines = code.split('\n');
    let inBlock = false;
    lines.forEach((line, idx) => {
      if (line.trim().endsWith(':')) {
        inBlock = true;
      } else if (inBlock && line.trim() && !line.startsWith(' ') && !line.startsWith('\t')) {
        errors.push(`Line ${idx + 1} might have incorrect indentation`);
        inBlock = false;
      }
    });
  }

  private validateJavaScript(code: string, errors: string[]): void {
    // Check for balanced braces
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push(`Unbalanced braces: ${openBraces} opening, ${closeBraces} closing`);
    }

    // Check for balanced parentheses
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push(`Unbalanced parentheses: ${openParens} opening, ${closeParens} closing`);
    }

    // Check for balanced brackets
    const openBrackets = (code.match(/\[/g) || []).length;
    const closeBrackets = (code.match(/\]/g) || []).length;
    if (openBrackets !== closeBrackets) {
      errors.push(`Unbalanced brackets: ${openBrackets} opening, ${closeBrackets} closing`);
    }
  }

  private validateCpp(code: string, errors: string[]): void {
    // Check for main function
    if (!code.includes('int main') && !code.includes('void main')) {
      errors.push('Missing main function');
    }

    // Check for balanced braces
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push(`Unbalanced braces: ${openBraces} opening, ${closeBraces} closing`);
    }

    // Check for balanced parentheses
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push(`Unbalanced parentheses: ${openParens} opening, ${closeParens} closing`);
    }

    // Check for semicolons
    const lines = code.split('\n');
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed && 
          !trimmed.startsWith('//') &&
          !trimmed.startsWith('/*') &&
          !trimmed.startsWith('*') &&
          !trimmed.startsWith('#') &&
          !trimmed.endsWith('{') &&
          !trimmed.endsWith('}') &&
          !trimmed.endsWith(';') &&
          trimmed.length > 10) {
        errors.push(`Line ${idx + 1} might be missing a semicolon`);
      }
    });
  }
}

// Export singleton instance
export const compileService = new CompileService();
