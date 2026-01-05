import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '../lib/supabase';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface GeneratedQuestion {
  title: string;
  question: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  language: string;
  test_cases: Array<{
    input: string;
    expected_output: string;
    is_hidden: boolean;
  }>;
  code_template: string;
  topic: string;
}

export class QuestionBankGenerator {
  private model;

  constructor() {
    // Using Gemini 2.0 Flash (experimental) - faster and more capable
    this.model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  async generateQuestions(count: number = 50, collegeId: string): Promise<GeneratedQuestion[]> {
    const questions: GeneratedQuestion[] = [];
    const topics = [
      'Arrays', 'Strings', 'Linked Lists', 'Stacks', 'Queues',
      'Trees', 'Graphs', 'Sorting', 'Searching', 'Dynamic Programming',
      'Recursion', 'Hash Tables', 'Greedy Algorithms', 'Backtracking'
    ];

    const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard'];
    const questionsPerDifficulty = Math.floor(count / 3);

    for (const difficulty of difficulties) {
      for (let i = 0; i < questionsPerDifficulty; i++) {
        const topic = topics[Math.floor(Math.random() * topics.length)];
        const question = await this.generateSingleQuestion(topic, difficulty);
        if (question) {
          questions.push(question);
        }
      }
    }

    return questions;
  }

  private async generateSingleQuestion(
    topic: string,
    difficulty: 'easy' | 'medium' | 'hard'
  ): Promise<GeneratedQuestion | null> {
    try {
      const prompt = `Generate a ${difficulty} level coding question about ${topic} for Java programming.

Return ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{
  "title": "Question Title",
  "question": "Detailed problem description with examples",
  "difficulty_level": "${difficulty}",
  "language": "java",
  "topic": "${topic}",
  "code_template": "public class Main {\\n    public static void main(String[] args) {\\n        // Your code here\\n    }\\n}",
  "test_cases": [
    {
      "input": "sample input",
      "expected_output": "expected output",
      "is_hidden": false
    },
    {
      "input": "test input 1",
      "expected_output": "output 1",
      "is_hidden": true
    },
    {
      "input": "test input 2",
      "expected_output": "output 2",
      "is_hidden": true
    }
  ]
}

Requirements:
- Make it a practical coding problem
- Include clear input/output format
- Provide at least 3 test cases (1 visible, 2 hidden)
- Code template should be valid Java
- Question should be solvable in 10-15 minutes`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean the response - remove markdown code blocks if present
      let cleanText = text.trim();
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/```\n?/g, '');
      }
      
      const question = JSON.parse(cleanText);
      return question;
    } catch (error) {
      console.error(`Error generating question for ${topic} (${difficulty}):`, error);
      return null;
    }
  }

  async saveQuestionsToDatabase(
    questions: GeneratedQuestion[],
    collegeId: string
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const question of questions) {
      try {
        const { error } = await supabase.from('question_bank').insert({
          title: question.title,
          question: question.question,
          difficulty_level: question.difficulty_level,
          language: question.language,
          test_cases: question.test_cases,
          code_template: question.code_template,
          topic: question.topic,
          college_id: collegeId,
          created_at: new Date().toISOString()
        });

        if (error) {
          console.error('Error saving question:', error);
          failed++;
        } else {
          success++;
        }
      } catch (error) {
        console.error('Error saving question:', error);
        failed++;
      }
    }

    return { success, failed };
  }

  async checkAndGenerateIfNeeded(collegeId: string): Promise<boolean> {
    try {
      // Check if questions exist for this college
      const { count, error } = await supabase
        .from('question_bank')
        .select('*', { count: 'exact', head: true })
        .eq('college_id', collegeId);

      if (error) {
        console.error('Error checking questions:', error);
        return false;
      }

      // If less than 10 questions, generate 50
      if ((count || 0) < 10) {
        console.log(`Only ${count} questions found. Generating 50 new questions...`);
        const questions = await this.generateQuestions(50, collegeId);
        const result = await this.saveQuestionsToDatabase(questions, collegeId);
        console.log(`Generated questions: ${result.success} success, ${result.failed} failed`);
        return result.success > 0;
      }

      return true;
    } catch (error) {
      console.error('Error in checkAndGenerateIfNeeded:', error);
      return false;
    }
  }
}

export const questionBankGenerator = new QuestionBankGenerator();
