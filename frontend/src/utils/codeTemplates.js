// Code Templates Utility
// Client-side code template management

export const defaultTemplates = {
  c: `#include <stdio.h>
#include <stdlib.h>

int main() {
    // Your code here
    
    return 0;
}`,

  cpp: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    // Your code here
    
    return 0;
}`,

  java: `public class Main {
    public static void main(String[] args) {
        // Your code here
        
    }
}`,

  python: `def solution():
    # Your code here
    pass

if __name__ == "__main__":
    solution()`,

  javascript: `function solution() {
    // Your code here
    
}

solution();`,

  typescript: `function solution(): void {
    // Your code here
    
}

solution();`,

  go: `package main

import "fmt"

func main() {
    // Your code here
    
}`,

  rust: `fn main() {
    // Your code here
    
}`,

  ruby: `def solution
    # Your code here
    
end

solution()`,

  php: `<?php

function solution() {
    // Your code here
    
}

solution();

?>`,

  csharp: `using System;

class Program {
    static void Main() {
        // Your code here
        
    }
}`,

  swift: `import Foundation

func solution() {
    // Your code here
    
}

solution()`,

  kotlin: `fun main() {
    // Your code here
    
}`,

  scala: `object Main extends App {
    // Your code here
    
}`,

  r: `# Your code here

`,

  perl: `#!/usr/bin/perl
use strict;
use warnings;

# Your code here

`,

  haskell: `main :: IO ()
main = do
    -- Your code here
    putStrLn "Hello"`,

  lua: `-- Your code here

`,

  bash: `#!/bin/bash

# Your code here

`,

  sql: `-- Your code here
SELECT * FROM table_name;`
};

/**
 * Get default template for a language
 */
export const getDefaultTemplate = (language) => {
  const normalizedLang = language?.toLowerCase() || 'python';
  return defaultTemplates[normalizedLang] || `// Your code here\n\n`;
};

/**
 * Get template with custom function signature
 */
export const getTemplateWithSignature = (language, signature) => {
  if (!signature) {
    return getDefaultTemplate(language);
  }

  const normalizedLang = language?.toLowerCase() || 'python';

  switch (normalizedLang) {
    case 'python':
      return `${signature}\n    # Your code here\n    pass\n`;
    
    case 'javascript':
    case 'typescript':
      return `${signature}\n    // Your code here\n    \n}\n`;
    
    case 'java':
      return `public class Main {\n    ${signature}\n        // Your code here\n        \n    }\n}\n`;
    
    case 'cpp':
    case 'c':
      return `${signature}\n    // Your code here\n    \n}\n`;
    
    default:
      return `${signature}\n    // Your code here\n    \n}\n`;
  }
};

/**
 * Load template for a question
 * Priority: custom template > function signature > default template
 */
export const loadQuestionTemplate = (question, language) => {
  // 1. Check for custom template
  if (question?.code_template) {
    return question.code_template;
  }

  // 2. Check for function signature
  if (question?.function_signature) {
    return getTemplateWithSignature(language, question.function_signature);
  }

  // 3. Return default template
  return getDefaultTemplate(language);
};

/**
 * Check if code has been modified from template
 */
export const isCodeModified = (code, template) => {
  if (!code || !template) return false;
  
  // Remove whitespace and comments for comparison
  const cleanCode = code.replace(/\/\/.*|\/\*[\s\S]*?\*\/|#.*/g, '').trim();
  const cleanTemplate = template.replace(/\/\/.*|\/\*[\s\S]*?\*\/|#.*/g, '').trim();
  
  return cleanCode !== cleanTemplate;
};

/**
 * Get language display name
 */
export const getLanguageDisplayName = (language) => {
  const displayNames = {
    c: 'C',
    cpp: 'C++',
    java: 'Java',
    python: 'Python',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    go: 'Go',
    rust: 'Rust',
    ruby: 'Ruby',
    php: 'PHP',
    csharp: 'C#',
    swift: 'Swift',
    kotlin: 'Kotlin',
    scala: 'Scala',
    r: 'R',
    perl: 'Perl',
    haskell: 'Haskell',
    lua: 'Lua',
    bash: 'Bash',
    sql: 'SQL'
  };

  return displayNames[language?.toLowerCase()] || language;
};

/**
 * Get Monaco editor language ID
 */
export const getMonacoLanguage = (language) => {
  const monacoLanguages = {
    c: 'c',
    cpp: 'cpp',
    java: 'java',
    python: 'python',
    javascript: 'javascript',
    typescript: 'typescript',
    go: 'go',
    rust: 'rust',
    ruby: 'ruby',
    php: 'php',
    csharp: 'csharp',
    swift: 'swift',
    kotlin: 'kotlin',
    scala: 'scala',
    r: 'r',
    perl: 'perl',
    haskell: 'haskell',
    lua: 'lua',
    bash: 'shell',
    sql: 'sql'
  };

  return monacoLanguages[language?.toLowerCase()] || 'plaintext';
};

export default {
  getDefaultTemplate,
  getTemplateWithSignature,
  loadQuestionTemplate,
  isCodeModified,
  getLanguageDisplayName,
  getMonacoLanguage,
  defaultTemplates
};
