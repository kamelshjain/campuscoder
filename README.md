# Campus Coder

A comprehensive coding platform designed for educational institutions to conduct programming assessments, practice sessions, and manage coding curricula.

## 🚀 Features

### Core Functionality
- **Timed Coding Tests** - LeetCode-style assessments with visible and hidden test cases
- **Practice Mode** - Topic-based coding practice with progressive difficulty
- **Real-time Code Execution** - Support for Python, JavaScript, C++, and Java
- **Question Bank Management** - Excel import/export with bulk question management
- **Multi-role Support** - Students, Instructors, and Administrators

### Advanced Features
- **AI-Powered Analysis** - Code analysis and hints using Gemini API
- **Plagiarism Detection** - JPlag integration for academic integrity
- **Performance Analytics** - Detailed progress tracking and insights
- **Discussion Forums** - Collaborative learning environment
- **Gamification** - Badges, leaderboards, and achievements

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14 with React
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **Code Editor**: Monaco Editor

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase)
- **Code Execution**: Piston API (fast execution in 1-3 seconds)
- **AI Services**: Google Gemini API

### Infrastructure
- **Database**: Supabase (PostgreSQL with real-time features)
- **Authentication**: Supabase Auth with RLS policies
- **Deployment**: Docker support included
- **File Storage**: Supabase Storage

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Google Gemini API key (optional, for AI features)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/kamelshjain/campuscoder.git
   cd campuscoder
   ```

2. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```

3. **Environment Setup**
   
   **Backend** (`backend/.env`):
   ```env
   # Supabase Configuration
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_KEY=your_supabase_service_role_key
   SUPABASE_ANON_KEY=your_supabase_anon_key

   # Gemini AI (Optional)
   GEMINI_API_KEY=your_gemini_api_key

   # Server Configuration
   PORT=4000
   NODE_ENV=development
   ```

   **Frontend** (`frontend/.env.local`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

4. **Database Setup**
   
   Run the migration in your Supabase SQL Editor:
   ```sql
   -- Copy and paste contents from FINAL_MIGRATION_RUN_THIS.sql
   ```

5. **Start the application**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run dev

   # Frontend (Terminal 2)
   cd frontend
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000

## 🏗 Project Structure

```
campuscoder/
├── frontend/                 # Next.js React application
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # Reusable React components
│   │   ├── lib/            # Utility libraries
│   │   └── utils/          # Helper functions
│   └── public/             # Static assets
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   ├── db/            # Database migrations
│   │   └── types/         # TypeScript definitions
│   └── test-*.js          # Test scripts
├── docker-compose.yml      # Docker configuration
└── *.sql                  # Database migrations
```

## 🎯 Usage

### For Students
1. **Register/Login** - Create account or sign in
2. **Take Tests** - Join timed coding assessments
3. **Practice** - Solve problems by topic/difficulty
4. **View Results** - Check performance and get AI feedback
5. **Track Progress** - Monitor improvement over time

### For Instructors
1. **Question Management** - Upload questions via Excel
2. **Create Tests** - Set up timed assessments
3. **Monitor Students** - Track class performance
4. **Plagiarism Check** - Detect academic dishonesty
5. **Analytics** - View detailed reports

### For Administrators
1. **User Management** - Manage students and instructors
2. **College Setup** - Configure institutional settings
3. **System Monitoring** - Oversee platform usage
4. **Data Export** - Generate comprehensive reports

## 🔧 Key Features Explained

### LeetCode-Style Testing
- **Run Code**: Test with visible test cases only
- **Submit**: Run all test cases (visible + hidden)
- **Fast Execution**: 1-3 seconds using Piston API
- **Real-time Feedback**: Immediate results display

### Question Bank Management
- **Excel Import**: Bulk upload questions with test cases
- **Template Support**: Standardized question format
- **Multi-language**: Support for 4 programming languages
- **Categorization**: Topic-based organization

### AI Integration
- **Code Analysis**: Automated code review
- **Hint System**: Progressive hints for learning
- **Performance Insights**: AI-powered feedback
- **Multi-model Support**: Gemini 2.0 with fallbacks

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up --build

# Production deployment
docker-compose -f docker-compose.prod.yml up --build
```

### Manual Deployment
1. Set up Supabase project
2. Configure environment variables
3. Run database migrations
4. Deploy frontend to Vercel/Netlify
5. Deploy backend to Railway/Heroku

## 🧪 Testing

The project includes comprehensive test scripts:

```bash
# Backend tests
cd backend

# Test code execution
node test-code-execution.js

# Test API endpoints
node test-all-apis.js

# Test database operations
node test-direct-submission.js

# Test AI services
node test-gemini-integration.js
```

## 📊 Performance

- **Code Execution**: 1-3 seconds (Piston API)
- **Database Queries**: <200ms average
- **Page Load**: <2 seconds
- **Concurrent Users**: Supports 100+ simultaneous users

## 🔒 Security

- **Authentication**: Supabase Auth with JWT tokens
- **Authorization**: Row Level Security (RLS) policies
- **Data Validation**: Input sanitization and validation
- **Secret Management**: Environment-based configuration
- **CORS**: Properly configured cross-origin requests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in the codebase
- Review the test scripts for examples

## 🎉 Acknowledgments

- **Piston API** - Fast code execution
- **Supabase** - Backend infrastructure
- **Google Gemini** - AI capabilities
- **Next.js** - Frontend framework
- **JPlag** - Plagiarism detection

---

**Campus Coder** - Empowering educational institutions with modern coding assessment tools.