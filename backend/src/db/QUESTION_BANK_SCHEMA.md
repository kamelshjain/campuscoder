# Question Bank Database Schema

This document describes the database schema for the Question Bank feature, which enables timed tests with AI-powered analysis.

## Tables

### question_bank
Stores coding questions that can be used in timed tests.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| title | TEXT | Question title |
| question | TEXT | Full question description |
| difficulty_level | TEXT | 'easy', 'medium', or 'hard' |
| language | TEXT | Programming language (JavaScript, Python, Java, C++) |
| test_cases | JSONB | Array of test cases with input/output |
| college_id | UUID | Reference to colleges table (nullable) |
| created_by | UUID | Reference to users table (nullable) |
| created_at | TIMESTAMP | Creation timestamp |

### timed_tests
Tracks student test sessions with 1-hour time limit.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| student_id | UUID | Reference to users table |
| difficulty_level | TEXT | 'easy', 'medium', or 'hard' |
| questions | JSONB | Array of 3 randomly selected questions |
| start_time | TIMESTAMP | Test start time |
| end_time | TIMESTAMP | Test end time (start_time + 1 hour) |
| submitted_at | TIMESTAMP | When student submitted (nullable) |
| status | TEXT | 'active', 'completed', or 'expired' |
| score | INTEGER | Total score (0-100) |

### test_submissions
Stores student code submissions for each question in a test.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| test_id | UUID | Reference to timed_tests table |
| question_id | UUID | Reference to question_bank table |
| code | TEXT | Student's submitted code |
| test_results | JSONB | Array of test case results |
| passed | BOOLEAN | Whether all test cases passed |
| submitted_at | TIMESTAMP | Submission timestamp |

### test_analysis
Stores AI-generated analysis and feedback for completed tests.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| test_id | UUID | Reference to timed_tests table (unique) |
| overall_analysis | TEXT | Overall performance summary |
| overall_score | INTEGER | Overall score (0-100) |
| strengths | JSONB | Array of identified strengths |
| improvements | JSONB | Array of areas for improvement |
| tips | JSONB | Array of actionable tips |
| question_feedback | JSONB | Per-question feedback array |
| recommended_focus | JSONB | Array of recommended focus areas |
| generated_at | TIMESTAMP | Analysis generation timestamp |

## Installation

1. Ensure you have already run the main `schema.sql` file
2. Run the migration in your Supabase SQL Editor:

```bash
# Copy the contents of question-bank-migration.sql
# Paste into Supabase SQL Editor
# Execute the script
```

Or use the Supabase CLI:

```bash
supabase db push
```

## Row Level Security (RLS)

All tables have RLS enabled with the following policies:

### question_bank
- Instructors/admins can view questions from their college
- Instructors/admins can insert questions
- Instructors/admins can update/delete their own questions

### timed_tests
- Students can view/insert/update their own tests
- Instructors/admins can view tests from their college students

### test_submissions
- Students can view/insert their own submissions
- Instructors/admins can view submissions from their college students

### test_analysis
- Students can view their own analysis
- Instructors/admins can view analysis from their college students
- System (service role) can insert/update analysis

## Indexes

Performance indexes are created on:
- question_bank: college_id, difficulty_level, language, created_by
- timed_tests: student_id, status
- test_submissions: test_id, question_id
- test_analysis: test_id

## Example Queries

### Get questions by difficulty
```sql
SELECT * FROM question_bank 
WHERE difficulty_level = 'medium' 
AND college_id = 'your-college-id';
```

### Get active tests for a student
```sql
SELECT * FROM timed_tests 
WHERE student_id = 'student-id' 
AND status = 'active';
```

### Get test analysis with submissions
```sql
SELECT 
  ta.*,
  tt.score,
  tt.difficulty_level,
  json_agg(ts.*) as submissions
FROM test_analysis ta
JOIN timed_tests tt ON tt.id = ta.test_id
LEFT JOIN test_submissions ts ON ts.test_id = tt.id
WHERE tt.student_id = 'student-id'
GROUP BY ta.id, tt.score, tt.difficulty_level;
```
