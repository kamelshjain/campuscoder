// Code Template Service
// Provides default code templates for different programming languages

export interface CodeTemplate {
  language: string;
  template: string;
  functionSignature?: string;
}

// Default templates for common languages
export const defaultTemplates: Record<string, string> = {
  // C
  'c': `#include <stdio.h>
#include <stdlib.h>

int main() {
    // Your code here
    
    return 0;
}`,

  // C++
  'cpp': `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    // Your code here
    
    return 0;
}`,

  // Java
  'java': `public class Main {
    public static void main(String[] args) {
        // Your code here
        
    }
}`,

  // Python
  'python': `def solution():
    # Your code here
    pass

if __name__ == "__main__":
    solution()`,

  // JavaScript
  'javascript': `function solution() {
    // Your code here
    
}

solution();`,

  // TypeScript
  'typescript': `function solution(): void {
    // Your code here
    
}

solution();`,

  // Go
  'go': `package main

import "fmt"

func main() {
    // Your code here
    
}`,

  // Rust
  'rust': `fn main() {
    // Your code here
    
}`,

  // Ruby
  'ruby': `def solution
    # Your code here
    
end

solution()`,

  // PHP
  'php': `<?php

function solution() {
    // Your code here
    
}

solution();

?>`,

  // C#
  'csharp': `using System;

class Program {
    static void Main() {
        // Your code here
        
    }
}`,

  // Swift
  'swift': `import Foundation

func solution() {
    // Your code here
    
}

solution()`,

  // Kotlin
  'kotlin': `fun main() {
    // Your code here
    
}`,

  // Scala
  'scala': `object Main extends App {
    // Your code here
    
}`,

  // R
  'r': `# Your code here

`,

  // Perl
  'perl': `#!/usr/bin/perl
use strict;
use warnings;

# Your code here

`,

  // Haskell
  'haskell': `main :: IO ()
main = do
    -- Your code here
    putStrLn "Hello"`,

  // Lua
  'lua': `-- Your code here

`,

  // Bash
  'bash': `#!/bin/bash

# Your code here

`,

  // SQL
  'sql': `-- Your code here
SELECT * FROM table_name;`
};

// Function signature templates for common problem types
export const functionSignatures: Record<string, Record<string, string>> = {
  'twoSum': {
    'python': 'def twoSum(nums: List[int], target: int) -> List[int]:',
    'javascript': 'function twoSum(nums, target) {',
    'java': 'public int[] twoSum(int[] nums, int target) {',
    'cpp': 'vector<int> twoSum(vector<int>& nums, int target) {',
    'c': 'int* twoSum(int* nums, int numsSize, int target, int* returnSize) {'
  },
  'reverseString': {
    'python': 'def reverseString(s: str) -> str:',
    'javascript': 'function reverseString(s) {',
    'java': 'public String reverseString(String s) {',
    'cpp': 'string reverseString(string s) {',
    'c': 'char* reverseString(char* s) {'
  },
  'isPalindrome': {
    'python': 'def isPalindrome(s: str) -> bool:',
    'javascript': 'function isPalindrome(s) {',
    'java': 'public boolean isPalindrome(String s) {',
    'cpp': 'bool isPalindrome(string s) {',
    'c': 'bool isPalindrome(char* s) {'
  }
};

/**
 * Get default template for a language
 */
export const getDefaultTemplate = (language: string): string => {
  const normalizedLang = language.toLowerCase();
  return defaultTemplates[normalizedLang] || `// Your code here\n\n`;
};

/**
 * Get function signature for a problem type and language
 */
export const getFunctionSignature = (
  problemType: string, 
  language: string
): string | null => {
  const signatures = functionSignatures[problemType];
  if (!signatures) return null;
  
  const normalizedLang = language.toLowerCase();
  return signatures[normalizedLang] || null;
};

/**
 * Generate custom template with function signature
 */
export const generateTemplate = (
  language: string,
  functionSignature?: string,
  customTemplate?: string
): string => {
  // If custom template provided, use it
  if (customTemplate) {
    return customTemplate;
  }

  // If function signature provided, wrap it in appropriate template
  if (functionSignature) {
    const normalizedLang = language.toLowerCase();
    
    switch (normalizedLang) {
      case 'python':
        return `${functionSignature}\n    # Your code here\n    pass\n`;
      
      case 'javascript':
      case 'typescript':
        return `${functionSignature}\n    // Your code here\n    \n}\n`;
      
      case 'java':
        return `public class Main {\n    ${functionSignature}\n        // Your code here\n        \n    }\n}\n`;
      
      case 'cpp':
      case 'c':
        return `${functionSignature}\n    // Your code here\n    \n}\n`;
      
      default:
        return `${functionSignature}\n    // Your code here\n    \n}\n`;
    }
  }

  // Otherwise, return default template
  return getDefaultTemplate(language);
};

/**
 * Validate template syntax (basic check)
 */
export const validateTemplate = (template: string, language: string): boolean => {
  if (!template || template.trim().length === 0) {
    return false;
  }

  const normalizedLang = language.toLowerCase();
  
  // Basic validation rules
  switch (normalizedLang) {
    case 'python':
      // Check for basic Python syntax
      return !template.includes('\t'); // Python should use spaces
    
    case 'java':
      // Check for class definition
      return template.includes('class') || template.includes('public');
    
    case 'c':
    case 'cpp':
      // Check for main function or includes
      return template.includes('main') || template.includes('#include');
    
    default:
      return true; // Accept for other languages
  }
};

export default {
  getDefaultTemplate,
  getFunctionSignature,
  generateTemplate,
  validateTemplate,
  defaultTemplates,
  functionSignatures
};
