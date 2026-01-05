# Campus Coder Backend

Express.js backend API for the Campus Coder platform.

## Prerequisites

- Node.js 18+
- npm or yarn

## Local Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase Database

Before running the backend, you need to set up your Supabase database:

**Follow the detailed setup guide:** [src/db/SETUP.md](src/db/SETUP.md)

This guide will walk you through:
- Creating a Supabase project
- Running database migrations
- Configuring Row Level Security (RLS)
- Getting your API credentials

### 3. Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Update the `.env` file with your actual credentials:

- `PORT`: Server port (default: 4000)
- `SUPABASE_URL`: Your Supabase project URL (from Step 2)
- `SUPABASE_SERVICE_KEY`: Your Supabase service role key (from Step 2)
- `JUDGE0_API_URL`: Judge0 API endpoint
- `JUDGE0_API_KEY`: Judge0 API key (if required)
- `AI_SERVICE_URL`: AI service endpoint (GPT4All or Hugging Face)
- `AI_SERVICE_KEY`: AI service API key
- `JPLAG_SERVICE_URL`: JPlag service endpoint

### 4. Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:4000` (or your configured PORT).

### 5. Build for Production

```bash
npm run build
```

### 6. Start Production Server

```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with hot reload (nodemon)
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests (to be implemented)

## API Endpoints

### Health Check

```
GET /health
```

Returns server status and timestamp.

## Project Structure

```
backend/
├── src/
│   ├── db/            # Database schema and migrations
│   │   ├── schema.sql       # Database schema
│   │   ├── rls-policies.sql # Row Level Security policies
│   │   └── SETUP.md         # Supabase setup guide
│   ├── lib/           # Shared utilities
│   │   └── supabase.ts      # Supabase client configuration
│   ├── routes/        # API route definitions
│   ├── controllers/   # Request handlers
│   ├── services/      # Business logic and external integrations
│   ├── middleware/    # Express middleware
│   ├── types/         # TypeScript type definitions
│   │   └── database.ts      # Database type definitions
│   └── index.ts       # Application entry point
├── dist/              # Compiled JavaScript (generated)
├── .env               # Environment variables (not in git)
├── .env.example       # Environment variables template
├── package.json       # Dependencies and scripts
├── tsconfig.json      # TypeScript configuration
└── README.md          # This file
```

## Development Notes

- The server uses TypeScript for type safety
- CORS is enabled for frontend integration
- Environment variables are loaded via dotenv
- Hot reload is enabled in development mode via nodemon
