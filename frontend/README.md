# Campus Coder - Frontend

This is the frontend application for Campus Coder, a web-based coding education platform built with Next.js 14+.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: JavaScript
- **Styling**: Tailwind CSS
- **Code Editor**: Monaco Editor (@monaco-editor/react)
- **State Management**: TanStack React Query
- **Authentication & Database**: Supabase

## Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # React components
│   ├── lib/              # Utility functions and shared libraries
│   │   └── supabase.js   # Supabase client configuration
│   └── types/            # Type definitions
├── public/               # Static assets
└── package.json
```

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Backend API running (see backend/README.md)
- Supabase project configured

## Environment Variables

Create a `.env.local` file in the frontend directory with the following variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Note**: Get your Supabase credentials by following the setup guide in `backend/src/db/SETUP.md`

## Local Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase** (if not already done):
   - Follow the setup guide in `backend/src/db/SETUP.md`
   - This will give you the credentials needed for the next step

3. **Configure environment variables**:
   - Copy `.env.local.example` to `.env.local`:
     ```bash
     cp .env.local.example .env.local
     ```
   - Update the values with your Supabase credentials and backend API URL

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - The page will auto-reload when you make changes

## Available Scripts

- `npm run dev` - Start the development server on port 3000
- `npm run build` - Build the application for production
- `npm start` - Start the production server
- `npm run lint` - Run ESLint to check code quality

## Key Features

- **Monaco Code Editor**: Browser-based code editor with syntax highlighting
- **Real-time Code Execution**: Execute code and see results instantly
- **AI Hints**: Get contextual hints while solving problems
- **Assignment Management**: View and submit coding assignments
- **Plagiarism Detection**: Instructor tools for code similarity analysis
- **Authentication**: Secure login with college affiliation

## Development Notes

- The application uses Next.js App Router (not Pages Router)
- Tailwind CSS is configured for styling
- React Query handles server state management
- Monaco Editor provides the code editing experience
- Supabase handles authentication and data persistence

## Troubleshooting

**Port already in use**:
```bash
# Kill the process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Dependencies issues**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Monaco Editor Documentation](https://microsoft.github.io/monaco-editor/)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Supabase Documentation](https://supabase.com/docs)
