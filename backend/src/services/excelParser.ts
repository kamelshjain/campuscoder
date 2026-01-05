import * as XLSX from 'xlsx';

export interface ParsedQuestion {
  title: string;
  question: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  language: string;
  visible_test_cases: Array<{
    input: string;
    expected_output: string;
  }>;
  hidden_test_cases: Array<{
    input: string;
    expected_output: string;
  }>;
}

export interface ParseError {
  row: number;
  field: string;
  message: string;
}

export interface ParseResult {
  questions: ParsedQuestion[];
  errors: ParseError[];
}

const REQUIRED_COLUMNS = [
  'title',
  'question',
  'difficulty_level',
  'language'
];

const VALID_DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];
const VALID_LANGUAGES = ['javascript', 'python', 'java', 'cpp', 'c'];

/**
 * Parse Excel file buffer and extract questions
 */
export function parseQuestionBankExcel(buffer: Buffer): ParseResult {
  const questions: ParsedQuestion[] = [];
  const errors: ParseError[] = [];

  try {
    // Read workbook from buffer
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      errors.push({
        row: 0,
        field: 'sheet',
        message: 'No sheets found in Excel file'
      });
      return { questions, errors };
    }

    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    if (rows.length === 0) {
      errors.push({
        row: 0,
        field: 'data',
        message: 'No data rows found in Excel file'
      });
      return { questions, errors };
    }

    // Validate columns
    const firstRow = rows[0];
    const missingColumns = REQUIRED_COLUMNS.filter(col => !(col in firstRow));

    if (missingColumns.length > 0) {
      errors.push({
        row: 0,
        field: 'columns',
        message: `Missing required columns: ${missingColumns.join(', ')}`
      });
      return { questions, errors };
    }

    // Process each row
    rows.forEach((row, index) => {
      const rowNumber = index + 2; // Excel rows start at 1, header is row 1
      const rowErrors: ParseError[] = [];

      // Validate required fields
      if (!row.title || row.title.trim() === '') {
        rowErrors.push({
          row: rowNumber,
          field: 'title',
          message: 'Title is required'
        });
      }

      if (!row.question || row.question.trim() === '') {
        rowErrors.push({
          row: rowNumber,
          field: 'question',
          message: 'Question is required'
        });
      }

      // Validate difficulty level
      const difficulty = row.difficulty_level?.toString().toLowerCase().trim();
      if (!difficulty || !VALID_DIFFICULTY_LEVELS.includes(difficulty)) {
        rowErrors.push({
          row: rowNumber,
          field: 'difficulty_level',
          message: `Invalid difficulty level. Must be one of: ${VALID_DIFFICULTY_LEVELS.join(', ')}`
        });
      }

      // Validate language
      const language = row.language?.toString().toLowerCase().trim();
      if (!language || !VALID_LANGUAGES.includes(language)) {
        rowErrors.push({
          row: rowNumber,
          field: 'language',
          message: `Invalid language. Must be one of: ${VALID_LANGUAGES.join(', ')}`
        });
      }

      // Parse test cases - separate visible and hidden
      const visibleTestCases: Array<{ input: string, expected_output: string }> = [];
      const hiddenTestCases: Array<{ input: string, expected_output: string }> = [];

      // Helper to add test case
      const addTestCase = (input: any, output: any, isHidden: boolean, index: number) => {
        if ((input !== undefined && input !== '') || (output !== undefined && output !== '')) {
          if (input === undefined || input === '') {
            rowErrors.push({
              row: rowNumber,
              field: `${isHidden ? 'hidden' : 'visible'}_input_${index}`,
              message: `Input is required for ${isHidden ? 'hidden' : 'visible'} test case ${index}`
            });
          } else if (output === undefined || output === '') {
            rowErrors.push({
              row: rowNumber,
              field: `${isHidden ? 'hidden' : 'visible'}_output_${index}`,
              message: `Output is required for ${isHidden ? 'hidden' : 'visible'} test case ${index}`
            });
          } else {
            const testCase = {
              input: input.toString(),
              expected_output: output.toString()
            };
            if (isHidden) {
              hiddenTestCases.push(testCase);
            } else {
              visibleTestCases.push(testCase);
            }
          }
        }
      };

      // Parse up to 3 visible test cases
      for (let i = 1; i <= 3; i++) {
        addTestCase(row[`visible_input_${i}`], row[`visible_output_${i}`], false, i);
      }

      // Parse up to 8 hidden test cases
      for (let i = 1; i <= 8; i++) {
        addTestCase(row[`hidden_input_${i}`], row[`hidden_output_${i}`], true, i);
      }

      // Fallback for backward compatibility
      if (visibleTestCases.length === 0 && hiddenTestCases.length === 0) {
        if (row.test_input && row.expected_output) {
          visibleTestCases.push({
            input: row.test_input.toString(),
            expected_output: row.expected_output.toString()
          });
        }
      }

      if (visibleTestCases.length === 0) {
        rowErrors.push({
          row: rowNumber,
          field: 'visible_test_cases',
          message: 'At least one visible test case is required'
        });
      }

      if (hiddenTestCases.length === 0) {
        rowErrors.push({
          row: rowNumber,
          field: 'hidden_test_cases',
          message: 'At least one hidden test case is required'
        });
      }

      // If there are validation errors, add them and skip this row
      if (rowErrors.length > 0) {
        errors.push(...rowErrors);
        return;
      }

      // Create question object with separate visible/hidden test cases
      questions.push({
        title: row.title.trim(),
        question: row.question.trim(),
        difficulty_level: difficulty as 'easy' | 'medium' | 'hard',
        language: language,
        visible_test_cases: visibleTestCases,
        hidden_test_cases: hiddenTestCases
      });
    });

  } catch (error) {
    errors.push({
      row: 0,
      field: 'file',
      message: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`
    });
  }

  return { questions, errors };
}

/**
 * Validate a single question object
 */
export function validateQuestion(question: Partial<ParsedQuestion>): string[] {
  const errors: string[] = [];

  if (!question.title || question.title.trim() === '') {
    errors.push('Title is required');
  }

  if (!question.question || question.question.trim() === '') {
    errors.push('Question is required');
  }

  if (!question.difficulty_level || !VALID_DIFFICULTY_LEVELS.includes(question.difficulty_level)) {
    errors.push(`Difficulty level must be one of: ${VALID_DIFFICULTY_LEVELS.join(', ')}`);
  }

  if (!question.language || !VALID_LANGUAGES.includes(question.language)) {
    errors.push(`Language must be one of: ${VALID_LANGUAGES.join(', ')}`);
  }

  if (!question.visible_test_cases || question.visible_test_cases.length === 0) {
    errors.push('At least one visible test case is required');
  }

  if (!question.hidden_test_cases || question.hidden_test_cases.length === 0) {
    errors.push('At least one hidden test case is required');
  }

  return errors;
}
