import { supabase } from '../lib/supabase';

export interface SelectedQuestion {
  question_id: string;
  title: string;
  question: string;
  language: string;
  test_cases: any[];
}

/**
 * Randomly select 3 questions from the question bank based on difficulty level
 * @param collegeId - The college ID to filter questions
 * @param difficultyLevel - The difficulty level (easy, medium, hard)
 * @returns Array of 3 randomly selected questions
 */
export async function selectRandomQuestions(
  collegeId: string,
  difficultyLevel: 'easy' | 'medium' | 'hard'
): Promise<SelectedQuestion[]> {
  try {
    // Fetch all questions matching the criteria
    // Temporarily not filtering by college_id to allow any questions
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('id, title, question, language, difficulty_level, test_cases, code_template')
      // .eq('college_id', collegeId) // Temporarily disabled - allows any college's questions
      .eq('difficulty_level', difficultyLevel);

    if (error) {
      throw new Error(`Failed to fetch questions: ${error.message}`);
    }

    if (!questions || questions.length === 0) {
      throw new Error(`No questions found for difficulty level: ${difficultyLevel}`);
    }

    // If there are fewer than 3 questions, return all available
    if (questions.length <= 3) {
      return questions.map(q => ({
        question_id: q.id,
        title: q.title,
        question: q.question,
        language: q.language,
        difficulty: q.difficulty_level,
        test_cases: q.test_cases,
        code_template: q.code_template
      }));
    }

    // Randomly select 3 questions using Fisher-Yates shuffle
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Take the first 3 questions
    const selected = shuffled.slice(0, 3);

    return selected.map(q => ({
      question_id: q.id,
      title: q.title,
      question: q.question,
      language: q.language,
      difficulty: q.difficulty_level,
      test_cases: q.test_cases,
      code_template: q.code_template
    }));
  } catch (error) {
    console.error('Error selecting random questions:', error);
    throw error;
  }
}

/**
 * Validate that enough questions exist for a given difficulty level
 * @param collegeId - The college ID to filter questions
 * @param difficultyLevel - The difficulty level to check
 * @returns Object with validation result and count
 */
export async function validateQuestionAvailability(
  collegeId: string,
  difficultyLevel: 'easy' | 'medium' | 'hard'
): Promise<{ available: boolean; count: number; message?: string }> {
  try {
    const { count, error } = await supabase
      .from('question_bank')
      .select('*', { count: 'exact', head: true })
      // .eq('college_id', collegeId) // Temporarily disabled - allows any college's questions
      .eq('difficulty_level', difficultyLevel);

    if (error) {
      throw new Error(`Failed to check question availability: ${error.message}`);
    }

    const questionCount = count || 0;

    if (questionCount === 0) {
      return {
        available: false,
        count: 0,
        message: `No questions available for difficulty level: ${difficultyLevel}`
      };
    }

    if (questionCount < 3) {
      return {
        available: true,
        count: questionCount,
        message: `Only ${questionCount} question(s) available for difficulty level: ${difficultyLevel}. Test will include all available questions.`
      };
    }

    return {
      available: true,
      count: questionCount
    };
  } catch (error) {
    console.error('Error validating question availability:', error);
    throw error;
  }
}
