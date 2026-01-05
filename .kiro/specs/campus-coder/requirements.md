# Requirements Document

## Introduction

Campus Coder is a web-based coding education platform designed to support approximately 100 students across multiple colleges. The system provides an integrated development environment with code execution capabilities, AI-powered hints, and plagiarism detection. Students can write, execute, and submit code while receiving limited AI assistance that encourages independent problem-solving.

## Glossary

- **Platform**: The Campus Coder web application system
- **Student**: A registered user who writes and submits code solutions
- **Assignment**: A coding problem or task assigned to students
- **Code Submission**: Student-written code submitted for evaluation
- **AI Hint System**: The component that generates limited assistance for students
- **Plagiarism Detector**: The component that compares code submissions for similarity
- **Code Executor**: The Judge0-based service that runs and evaluates student code
- **College**: An educational institution that students belong to
- **Confidence Score**: A numerical value (0-100) indicating the AI's certainty about its hints

## Requirements

### Requirement 1

**User Story:** As a student, I want to register and select my college, so that I can access the platform and be grouped with my institution

#### Acceptance Criteria

1. WHEN a new user accesses the registration page, THE Platform SHALL display a form requesting email, password, and college selection
2. THE Platform SHALL store the student's college affiliation in the authentication database
3. WHEN a student completes registration, THE Platform SHALL create an authenticated account linked to their selected college
4. THE Platform SHALL validate that the email address is unique before creating an account

### Requirement 2

**User Story:** As a student, I want to write code in a browser-based editor, so that I can work on assignments without installing local development tools

#### Acceptance Criteria

1. THE Platform SHALL provide a Monaco-based code editor in the web interface
2. THE Platform SHALL support syntax highlighting for common programming languages
3. WHEN a student types code, THE Platform SHALL save draft changes automatically every 30 seconds
4. THE Platform SHALL allow students to manually save their code at any time

### Requirement 3

**User Story:** As a student, I want to execute my code and see results, so that I can test my solution before submission

#### Acceptance Criteria

1. WHEN a student clicks the execute button, THE Platform SHALL send the code to the Code Executor service
2. THE Code Executor SHALL run the submitted code in an isolated environment
3. WHEN code execution completes, THE Platform SHALL display the output, errors, or execution results within 10 seconds
4. IF code execution exceeds 5 seconds, THEN THE Code Executor SHALL terminate the process and return a timeout message

### Requirement 4

**User Story:** As a student, I want to request AI hints when I'm stuck, so that I can get guidance without receiving complete solutions

#### Acceptance Criteria

1. WHEN a student requests a hint, THE AI Hint System SHALL analyze the current code and assignment context
2. THE AI Hint System SHALL return exactly 3 bullet points of guidance
3. THE AI Hint System SHALL return a confidence score between 0 and 100 with each hint response
4. THE AI Hint System SHALL NOT include code snippets or complete solutions in the hint bullets
5. WHEN generating hints, THE AI Hint System SHALL limit each bullet point to 100 characters maximum

### Requirement 5

**User Story:** As an instructor, I want to detect plagiarism between student submissions, so that I can identify potential academic integrity violations

#### Acceptance Criteria

1. WHEN an instructor requests plagiarism analysis, THE Plagiarism Detector SHALL compare all Code Submissions for the specified Assignment
2. THE Plagiarism Detector SHALL use JPlag to calculate similarity percentages between submission pairs
3. THE Plagiarism Detector SHALL return a single percentage value for each comparison pair
4. WHEN displaying results, THE Platform SHALL show similarity percentages in a comparison matrix format

### Requirement 6

**User Story:** As an instructor, I want to create assignments with problem descriptions, so that students have clear coding tasks to complete

#### Acceptance Criteria

1. THE Platform SHALL provide an interface for instructors to create new Assignments
2. WHEN creating an Assignment, THE Platform SHALL require a title, description, and programming language
3. THE Platform SHALL store Assignment details in the database with a unique identifier
4. THE Platform SHALL allow instructors to specify test cases for automated evaluation

### Requirement 7

**User Story:** As a student, I want to submit my completed code, so that it can be evaluated and graded

#### Acceptance Criteria

1. WHEN a student clicks submit, THE Platform SHALL save the Code Submission with a timestamp
2. THE Platform SHALL associate the Code Submission with the student's account and the Assignment
3. THE Platform SHALL execute the submitted code against instructor-defined test cases
4. WHEN test execution completes, THE Platform SHALL display pass/fail results for each test case

### Requirement 8

**User Story:** As an administrator, I want to manage the list of available colleges, so that students can select from valid institutions during registration

#### Acceptance Criteria

1. THE Platform SHALL maintain a database table of college names and identifiers
2. THE Platform SHALL provide an administrative interface to add, edit, or remove colleges
3. WHEN displaying the registration form, THE Platform SHALL populate the college dropdown from the database
4. THE Platform SHALL prevent deletion of colleges that have associated student accounts

### Requirement 9

**User Story:** As a system administrator, I want to deploy the platform using Docker containers, so that setup and scaling are simplified

#### Acceptance Criteria

1. THE Platform SHALL provide Dockerfile configurations for the backend service
2. THE Platform SHALL provide Dockerfile configurations for the frontend service
3. THE Platform SHALL include a docker-compose configuration that orchestrates all services
4. WHEN deployed, THE Platform SHALL support approximately 100 concurrent student users

### Requirement 10

**User Story:** As an instructor, I want to import student rosters from Excel files, so that I can efficiently add multiple students to the platform

#### Acceptance Criteria

1. THE Platform SHALL accept Excel file uploads in XLSX format
2. THE Platform SHALL provide a sample Excel template with required columns (name, email, college)
3. WHEN processing an upload, THE Platform SHALL validate each row for required fields and format
4. THE Platform SHALL create student accounts for all valid rows and report any errors for invalid entries
