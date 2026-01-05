# Design Document

## Overview

Campus Coder is a monorepo-based web application consisting of a Next.js frontend and Express backend. The system integrates with Supabase for authentication and data persistence, Judge0 for code execution, GPT4All/Hugging Face for AI hints, and JPlag for plagiarism detection. The architecture prioritizes simplicity for prototype deployment while supporting ~100 concurrent students.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Student[Student Browser] --> Frontend[Next.js Frontend]
    Instructor[Instructor Browser] --> Frontend
    Frontend --> Backend[Express Backend API]
    Backend --> Supabase[(Supabase DB + Auth)]
    Backend --> Judge0[Judge0 API]
    Backend --> AI[GPT4All/HF API]
    Backend --> JPlag[JPlag Service]
```

### Technology Stack

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- @monaco-editor/react for code editing
- Tailwind CSS for styling
- React Query for API state management

**Backend:**
- Node.js 18+
- Express.js
- TypeScript
- Supabase JS Client
- Axios for external API calls

**Infrastructure:**
- Supabase (hosted) - PostgreSQL database and authentication
- Judge0 - Code execution (self-hosted or public API)
- GPT4All or Hugging Face - AI hint generation
- JPlag - Plagiarism detection (Java-based, containerized)
- Docker & Docker Compose for deployment

### Monorepo Structure

```
campus-coder/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── README.md
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── types/
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── README.md
├── docker-compose.yml
├── .gitignore
├── README.md
└── sample-roster.xlsx
```

## Components and Interfaces

### Frontend Components

**1. Authentication Module**
- Login/Register pages with Supabase Auth
- College selection dropdown during registration
- Protected route middleware

**2. Code Editor Component**
- Monaco Editor integration
- Language selector
- Auto-save functionality (30s interval)
- Manual save button
- Execute button

**3. Assignment View**
- Assignment list for students
- Assignment details and description
- Code submission interface
- Test results display

**4. AI Hint Panel**
- Request hint button
- Display 3 bullet points
- Show confidence score
- Hint history

**5. Instructor Dashboard**
- Assignment creation form
- Student roster management
- Excel upload interface
- Plagiarism detection interface with similarity matrix

### Backend API Endpoints

**Authentication (via Supabase)**
- `POST /api/auth/register` - Register with college selection
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

**Assignments**
- `GET /api/assignments` - List assignments
- `GET /api/assignments/:id` - Get assignment details
- `POST /api/assignments` - Create assignment (instructor)
- `PUT /api/assignments/:id` - Update assignment (instructor)

**Code Execution**
- `POST /api/execute` - Execute code via Judge0
- Request: `{ code, language, stdin }`
- Response: `{ stdout, stderr, status, time, memory }`

**Submissions**
- `POST /api/submissions` - Submit code
- `GET /api/submissions/:assignmentId` - Get submissions for assignment
- `POST /api/submissions/:id/test` - Run test cases

**AI Hints**
- `POST /api/hints` - Request AI hint
- Request: `{ code, assignmentDescription, language }`
- Response: `{ hints: [string, string, string], confidence: number }`

**Plagiarism**
- `POST /api/plagiarism/analyze` - Analyze submissions
- Request: `{ assignmentId }`
- Response: `{ comparisons: [{ student1, student2, similarity }] }`

**Admin**
- `GET /api/colleges` - List colleges
- `POST /api/colleges` - Add college
- `POST /api/students/import` - Import from Excel

### External Service Integrations

**1. Judge0 Integration**
```typescript
interface Judge0Submission {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
}

interface Judge0Response {
  stdout: string;
  stderr: string;
  status: { description: string };
  time: string;
  memory: number;
}
```

**2. AI Hint Service**
```typescript
interface HintRequest {
  code: string;
  problemDescription: string;
  language: string;
}

interface HintResponse {
  hints: [string, string, string]; // Exactly 3 hints
  confidence: number; // 0-100
}
```

**3. JPlag Service**
```typescript
interface PlagiarismRequest {
  submissions: Array<{
    id: string;
    code: string;
    studentId: string;
  }>;
  language: string;
}

interface PlagiarismResponse {
  comparisons: Array<{
    submission1: string;
    submission2: string;
    similarity: number; // Percentage
  }>;
}
```

## Data Models

### Supabase Schema

**users** (managed by Supabase Auth)
- id (uuid, PK)
- email (text)
- role (enum: 'student', 'instructor', 'admin')
- college_id (uuid, FK)
- created_at (timestamp)

**colleges**
- id (uuid, PK)
- name (text)
- created_at (timestamp)

**assignments**
- id (uuid, PK)
- title (text)
- description (text)
- language (text)
- test_cases (jsonb)
- created_by (uuid, FK to users)
- created_at (timestamp)

**submissions**
- id (uuid, PK)
- assignment_id (uuid, FK)
- student_id (uuid, FK)
- code (text)
- status (enum: 'draft', 'submitted')
- test_results (jsonb)
- submitted_at (timestamp)

**code_drafts**
- id (uuid, PK)
- assignment_id (uuid, FK)
- student_id (uuid, FK)
- code (text)
- updated_at (timestamp)

**hint_requests**
- id (uuid, PK)
- student_id (uuid, FK)
- assignment_id (uuid, FK)
- code_snapshot (text)
- hints (jsonb)
- confidence (integer)
- created_at (timestamp)

## Error Handling

### Frontend Error Handling
- Display user-friendly error messages via toast notifications
- Handle network failures with retry logic
- Validate form inputs before submission
- Show loading states during async operations

### Backend Error Handling
- Centralized error middleware
- Structured error responses: `{ error: string, code: string, details?: any }`
- HTTP status codes:
  - 400: Bad Request (validation errors)
  - 401: Unauthorized
  - 403: Forbidden
  - 404: Not Found
  - 500: Internal Server Error
- Log errors with context for debugging
- Graceful degradation for external service failures

### External Service Failures
- Judge0 timeout: Return error after 10 seconds
- AI service unavailable: Return generic hints with 0 confidence
- JPlag failure: Log error and notify instructor
- Supabase connection issues: Retry with exponential backoff

## Testing Strategy

### Unit Tests
- Backend service layer functions
- AI hint formatting and validation
- Excel parsing logic
- Plagiarism result processing

### Integration Tests
- API endpoint responses
- Supabase database operations
- Judge0 code execution flow
- Authentication flow

### End-to-End Tests
- Student registration and login
- Code submission workflow
- AI hint request and display
- Instructor assignment creation

### Performance Considerations
- Code execution queue for Judge0 to handle concurrent requests
- Caching for assignment lists and college data
- Debounced auto-save to reduce database writes
- Pagination for submission lists and plagiarism results

## Deployment

### Docker Configuration

**Frontend Dockerfile:**
- Multi-stage build: build stage + production stage
- Node 18 Alpine base image
- Expose port 3000

**Backend Dockerfile:**
- Multi-stage build: build stage + production stage
- Node 18 Alpine base image
- Expose port 4000

**Docker Compose Services:**
- frontend (Next.js)
- backend (Express)
- judge0 (optional self-hosted)
- jplag (Java container)

### Environment Variables

**Frontend:**
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Backend:**
- `PORT`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `JUDGE0_API_URL`
- `JUDGE0_API_KEY`
- `AI_SERVICE_URL`
- `AI_SERVICE_KEY`
- `JPLAG_SERVICE_URL`

### Scaling Considerations
- Horizontal scaling via Docker replicas
- Load balancer for backend instances
- Connection pooling for Supabase
- Rate limiting for AI hint requests (prevent abuse)
