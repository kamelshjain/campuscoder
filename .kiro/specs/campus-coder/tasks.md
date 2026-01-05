# Implementation Plan

- [x] 1. Initialize monorepo structure and project configuration





  - Create root directory with frontend/ and backend/ folders
  - Initialize Git repository with .gitignore for Node.js projects
  - Create root README.md with project overview and quick start instructions
  - Create sample-roster.xlsx template with columns: name, email, college
  - _Requirements: 9.1, 9.2, 10.2_

- [x] 2. Set up backend Express application






  - Initialize Node.js project with TypeScript in backend/ folder
  - Install dependencies: express, @supabase/supabase-js, axios, cors, dotenv
  - Create src/ directory structure: routes/, controllers/, services/, middleware/, types/
  - Configure TypeScript with tsconfig.json
  - Create basic Express server with health check endpoint
  - Add package.json scripts: dev (nodemon), start, build
  - Create backend/README.md with local setup instructions
  - _Requirements: 9.1, 9.3_

- [x] 3. Set up frontend Next.js application





  - Initialize react.js 14+ project with javascipt in frontend/ folder
  - Install dependencies: @monaco-editor/react, @supabase/supabase-js, @tanstack/react-query, tailwindcss
  - Configure Tailwind CSS
  - Create src/app/ directory with basic layout
  - Create src/components/, src/lib/, src/types/ directories
  - Add package.json scripts: dev, build, start
  - Create frontend/README.md with local setup instructions
  - _Requirements: 2.1, 9.1_

- [x] 4. Configure Supabase integration and database schema





  - Create Supabase project and obtain credentials
  - Define database schema: users, colleges, assignments, submissions, code_drafts, hint_requests tables
  - Create SQL migration scripts for schema setup
  - Configure Row Level Security (RLS) policies
  - Set up Supabase client in backend with service key
  - Set up Supabase client in frontend with anon key
  - _Requirements: 1.2, 1.3, 8.3_

- [x] 5. Implement authentication system








  - Create backend auth routes: /api/auth/register, /api/auth/login, /api/auth/me
  - Implement registration controller with college selection validation
  - Create authentication middleware for protected routes
  - Build frontend login page with Supabase Auth
  - Build frontend registration page with college dropdown
  - Implement protected route wrapper for authenticated pages
  - Store user role (student/instructor/admin) in profiles table
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 6. Implement college management system





  - Create backend routes: GET /api/colleges, POST /api/colleges
  - Implement college controller with CRUD operations
  - Add validation to prevent deleting colleges with associated students
  - Create admin interface component for managing colleges
  - Populate college dropdown in registration form from API
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 7. Build Monaco code editor component





  - Create CodeEditor component with @monaco-editor/react
  - Implement language selector dropdown (JavaScript, Python, Java, C++)
  - Add syntax highlighting configuration for supported languages
  - Implement auto-save functionality with 30-second interval
  - Add manual save button
  - Create execute button with loading state
  - Store draft code in component state
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 8. Implement code execution service with Judge0





  - Create backend service for Judge0 API integration
  - Map programming languages to Judge0 language IDs
  - Implement POST /api/execute endpoint
  - Handle code submission to Judge0 with timeout (10 seconds)
  - Parse Judge0 response and format output
  - Return stdout, stderr, status, execution time, and memory usage
  - Implement error handling for Judge0 service failures
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 9. Create assignment management system





  - Implement backend routes: GET /api/assignments, GET /api/assignments/:id, POST /api/assignments, PUT /api/assignments/:id
  - Create assignment controller with validation
  - Build assignment creation form for instructors (title, description, language, test cases)
  - Create assignment list view for students
  - Build assignment detail page showing problem description
  - Store test cases as JSONB in database
  - Add role-based access control for instructor-only endpoints
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 10. Implement AI hint generation service





  - Set up GPT4All or Hugging Face API integration
  - Create hint service with prompt template
  - Implement POST /api/hints endpoint
  - Enforce exactly 3 bullet points in response (max 100 chars each)
  - Calculate and return confidence score (0-100)
  - Validate that hints contain no code snippets
  - Store hint requests in hint_requests table
  - Create AI hint panel component in frontend
  - Display hints and confidence score in UI
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 11. Build code submission system







  - Create POST /api/submissions endpoint
  - Implement submission controller to save code with timestamp
  - Associate submissions with student and assignment
  - Execute submitted code against test cases
  - Store test results as JSONB
  - Create submission form component
  - Display test case results (pass/fail) in UI
  - Show execution output and errors
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 12. Implement plagiarism detection with JPlag





  - Set up JPlag Java service in Docker container
  - Create plagiarism service to prepare submission files
  - Implement POST /api/plagiarism/analyze endpoint
  - Collect all submissions for specified assignment
  - Run JPlag comparison and parse results
  - Extract similarity percentages for each pair
  - Store plagiarism scores in database
  - Create plagiarism results component showing comparison matrix
  - Build instructor interface to trigger plagiarism analysis
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 13. Create Excel import functionality





  - Install xlsx parsing library (e.g., xlsx or exceljs)
  - Create POST /api/students/import endpoint
  - Implement Excel file parsing with validation
  - Validate required columns: name, email, college
  - Create student accounts for valid rows
  - Generate error report for invalid entries
  - Build file upload component in instructor dashboard
  - Display import results with success/error counts
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 14. Build instructor dashboard





  - Create instructor dashboard layout
  - Add assignment management section
  - Add student roster view
  - Add Excel import interface
  - Add plagiarism detection trigger
  - Display assignment statistics
  - Implement role-based access control
  - _Requirements: 5.4, 6.1, 10.1_

- [x] 15. Create Docker deployment configuration





  - Write Dockerfile for backend (multi-stage build with Node 18 Alpine)
  - Write Dockerfile for frontend (multi-stage build with Node 18 Alpine)
  - Create docker-compose.yml orchestrating all services
  - Configure environment variables for all services
  - Add Judge0 service to docker-compose (optional self-hosted)
  - Add JPlag service container
  - Document deployment steps in root README
  - Test deployment with ~100 concurrent users simulation
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ]* 16. Implement error handling and logging
  - Create centralized error middleware in backend
  - Implement structured error responses
  - Add frontend error toast notifications
  - Implement retry logic for network failures
  - Add loading states for async operations
  - Configure logging for debugging
  - _Requirements: 3.3, 3.4, 10.4_

- [ ]* 17. Add integration tests
  - Write tests for authentication flow
  - Write tests for code execution via Judge0
  - Write tests for submission workflow
  - Write tests for plagiarism detection
  - Write tests for Excel import
  - _Requirements: 1.3, 3.2, 7.3, 10.4_

- [ ]* 18. Implement performance optimizations
  - Add code execution queue for Judge0
  - Implement caching for assignment lists
  - Implement caching for college data
  - Add debouncing to auto-save functionality
  - Add pagination for submission lists
  - Add pagination for plagiarism results
  - _Requirements: 2.3, 9.4_

- [x] 16. Question Bank - Database Schema Setup





  - [x] 16.1 Create question_bank table with columns: id, title, question, difficulty_level, language, test_cases, college_id, created_by, created_at


  - [x] 16.2 Create timed_tests table with columns: id, student_id, difficulty_level, questions (JSONB), start_time, end_time, submitted_at, status, score



  - [x] 16.3 Create test_submissions table with columns: id, test_id, question_id, code, test_results (JSONB), passed, submitted_at


  - [x] 16.4 Create test_analysis table with columns: id, test_id, overall_analysis, overall_score, strengths (JSONB), improvements (JSONB), tips (JSONB), question_feedback (JSONB), recommended_focus (JSONB), generated_at







  - [x] 16.5 Create RLS policies for question_bank, timed_tests, test_submissions, and test_analysis tables




  - _Requirements: Database foundation for question bank and timed tests with AI analysis_

- [x] 17. Question Bank - Excel Upload and Management





  - [x] 17.1 Create Excel parser service (excelParser.ts) to parse .xlsx files with columns: title, question, difficulty_level, language, test_input, expected_output, hidden_testcases


  - [x] 17.2 Create question bank API endpoints: POST /api/questions/upload, GET /api/questions, GET /api/questions/:id, PUT /api/questions/:id, DELETE /api/questions/:id, GET /api/questions/stats


  - [x] 17.3 Implement question bank controller with file upload, validation, and CRUD operations


  - [x] 17.4 Create QuestionBankUpload component with drag-and-drop file upload interface


  - [x] 17.5 Create QuestionBankList component with filtering, search, and pagination


  - [x] 17.6 Create QuestionBankForm component for manual question creation/editing


  - _Requirements: Excel upload and question management for instructors_

- [-] 18. Question Bank - Test Generation and Timer



  - [x] 18.1 Create question selector service (questionSelector.ts) for random selection of 3 questions by difficulty


  - [ ] 18.2 Create test generation API endpoints: POST /api/tests/start, GET /api/tests/active, GET /api/tests/:id, POST /api/tests/:id/submit-question, POST /api/tests/:id/finish
  - [ ] 18.3 Implement timed test controller with test creation, submission handling, and auto-expiry after 1 hour
  - [ ] 18.4 Create TestStart component with difficulty selection interface
  - [ ] 18.5 Create TimedTest component with countdown timer, code editor, and auto-submit functionality
  - [ ] 18.6 Implement timer service with countdown logic, warnings at 10 minutes, and auto-submit on expiry
  - _Requirements: Random test generation with 1-hour timer and auto-submit_

- [ ] 19. Question Bank - Code Execution and Evaluation
  - [ ] 19.1 Integrate with existing Judge0 service for code execution against test cases
  - [ ] 19.2 Create test evaluator service (testEvaluator.ts) to compare outputs and calculate scores
  - [ ] 19.3 Implement submission handling to store code, execute against all test cases, and return results
  - _Requirements: Execute and evaluate student code submissions_

- [ ] 20. Question Bank - AI Analysis Generation
  - [ ] 20.1 Create AI analysis service (aiAnalysisService.ts) to generate personalized feedback using Hugging Face API
  - [ ] 20.2 Implement performance analyzer (performanceAnalyzer.ts) for code quality and efficiency scoring
  - [ ] 20.3 Create analysis generation API endpoints: POST /api/tests/:id/generate-analysis, GET /api/tests/:id/analysis
  - [ ] 20.4 Implement analysis controller to collect submissions, call AI service, and store analysis
  - [ ] 20.5 Create AIAnalysisPanel component to display overall assessment, strengths, improvements, tips, and per-question feedback
  - _Requirements: AI-powered analysis with strengths, improvements, and actionable tips_

- [ ] 21. Question Bank - Test Results and History
  - [ ] 21.1 Create test results API endpoints: GET /api/tests/:id/results, GET /api/tests/history, GET /api/tests/analysis/history, GET /api/tests/analysis/trends
  - [ ] 21.2 Create TestResults component with score display, AI analysis panel, and per-question results
  - [ ] 21.3 Create TestHistory component to list all completed tests with filtering and search
  - [ ] 21.4 Create AnalysisHistory component to view past test analyses
  - _Requirements: View test results with AI analysis and access historical data_

- [ ] 22. Question Bank - Performance Trends and Analytics
  - [ ] 22.1 Create trends calculation service to aggregate scores, calculate improvements, and identify focus areas
  - [ ] 22.2 Create PerformanceTrends component with charts for score progress and skill development
  - [ ] 22.3 Implement trends API endpoint GET /api/tests/analysis/trends with time-series data
  - _Requirements: Visualize performance trends and track improvement over time_

- [ ] 23. Question Bank - Integration and Polish
  - [ ] 23.1 Add question bank navigation to admin/instructor dashboard with quick stats
  - [ ] 23.2 Add "Take Test" interface to student dashboard with active test display
  - [ ] 23.3 Implement comprehensive error handling for uploads, AI failures, and timer issues
  - [ ] 23.4 Add loading states, progress indicators, and user feedback for all async operations
  - [ ] 23.5 Create downloadable sample Excel template with 10-15 example questions
  - [ ] 23.6 Write documentation for instructors (uploading questions) and students (taking tests)
  - _Requirements: Integration with existing dashboards and user experience polish_

- [ ]* 24. Question Bank - Testing and Deployment
  - [ ]* 24.1 Test Excel upload with various formats and edge cases
  - [ ]* 24.2 Test timer accuracy, auto-submit, and browser refresh handling
  - [ ]* 24.3 Test AI analysis generation with different code submissions
  - [ ]* 24.4 Test performance with 50+ concurrent users taking tests
  - [ ]* 24.5 Create database migration scripts and deploy to production
  - _Requirements: Comprehensive testing and production deployment_
