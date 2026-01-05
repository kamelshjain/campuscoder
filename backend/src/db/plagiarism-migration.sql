-- Plagiarism Detection Migration
-- Run this script in your Supabase SQL Editor to add plagiarism detection support

-- Create plagiarism_results table
CREATE TABLE IF NOT EXISTS plagiarism_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  comparisons JSONB NOT NULL,
  analyzed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_plagiarism_results_assignment_id ON plagiarism_results(assignment_id);

-- Add comment to table
COMMENT ON TABLE plagiarism_results IS 'Stores plagiarism analysis results for assignments';
COMMENT ON COLUMN plagiarism_results.comparisons IS 'JSONB array of comparison objects with similarity scores';
COMMENT ON COLUMN plagiarism_results.analyzed_by IS 'Instructor or admin who triggered the analysis';
