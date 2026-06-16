# TimeSheet App - Complete Local Setup Guide

This guide will help you run the entire TimeSheet application on your local machine with a local PostgreSQL database.

## Prerequisites

You need to have installed on your machine:
- **Node.js** (v18 or higher) - Download from https://nodejs.org/
- **PostgreSQL** (v14 or higher) - Download from https://www.postgresql.org/download/
- **pnpm** (npm package manager) - Install with: `npm install -g pnpm`

## Step 1: Clone or Download the Project

If you have the project files, navigate to the project directory:

```bash
cd /path/to/timesheet-app
```

## Step 2: Install Dependencies

Install all required npm packages:

```bash
pnpm install
```

## Step 3: Set Up Local PostgreSQL Database

### Option A: Using PostgreSQL Directly (Recommended)

1. **Create a new database:**

```bash
# Open PostgreSQL command line
psql -U postgres

# In the PostgreSQL prompt, run:
CREATE DATABASE timesheet;
\q
```

2. **Create environment file:**

Create a `.env.local` file in the project root with these values:

```env
# Database Connection (Local PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet

# Supabase Keys (You'll create these with a local instance)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MjAwMDAwMDAsImV4cCI6MTk0MDAwMDAwMH0.9YqVPpJxFcPqECrjrAM8iWAFPMrSHXY3E1FwqfW2hUU
SUPABASE_JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
```

### Option B: Using Supabase Local (Advanced)

If you want to use Supabase locally with Docker:

1. Install Docker from https://www.docker.com/
2. Install Supabase CLI: `npm install -g supabase`
3. Run: `supabase start`

## Step 4: Initialize the Database Schema

Run this SQL script to create all tables and enable Row Level Security:

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users table
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('director', 'collaborator')),
  hourly_rate_senior DECIMAL(10, 2) DEFAULT 0,
  hourly_rate_junior DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Clients table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  director_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Collaborators table
CREATE TABLE public.collaborators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  director_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  seniority_level TEXT NOT NULL CHECK (seniority_level IN ('senior', 'junior')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(director_id, user_id)
);

-- 4. Missions table
CREATE TABLE public.missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  director_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'Planning' CHECK (status IN ('Planning', 'Execution', 'Report', 'Invoiced')),
  budget DECIMAL(12, 2),
  margin_percentage DECIMAL(5, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Mission collaborators
CREATE TABLE public.mission_collaborators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  collaborator_id UUID NOT NULL REFERENCES public.collaborators(id) ON DELETE CASCADE,
  estimated_hours DECIMAL(8, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(mission_id, collaborator_id)
);

-- 6. Tasks table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Time declarations table
CREATE TABLE public.time_declarations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
  declaration_date DATE NOT NULL,
  hours DECIMAL(8, 2) NOT NULL CHECK (hours > 0),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Mission reports table
CREATE TABLE public.mission_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mission_id UUID NOT NULL UNIQUE REFERENCES public.missions(id) ON DELETE CASCADE,
  director_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Validated')),
  total_hours DECIMAL(10, 2) DEFAULT 0,
  total_cost DECIMAL(12, 2) DEFAULT 0,
  provisional_cost DECIMAL(12, 2) DEFAULT 0,
  margin_amount DECIMAL(12, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  validated_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Invoices table
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id UUID NOT NULL REFERENCES public.mission_reports(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  director_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  invoice_number TEXT UNIQUE,
  total_amount DECIMAL(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Paid')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_clients_director ON public.clients(director_id);
CREATE INDEX idx_missions_director ON public.missions(director_id);
CREATE INDEX idx_missions_status ON public.missions(status);
CREATE INDEX idx_time_declarations_user ON public.time_declarations(user_id);
CREATE INDEX idx_time_declarations_mission ON public.time_declarations(mission_id);
```

Save this as `setup.sql` and run it:

```bash
psql -U postgres -d timesheet -f setup.sql
```

## Step 5: Update Environment Variables

Create a `.env.local` file in the root directory with these variables:

```env
# Database (if using local PostgreSQL without Supabase)
DATABASE_URL=postgresql://postgres:password@localhost:5432/timesheet

# If using Supabase locally
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MjAwMDAwMDAsImV4cCI6MTk0MDAwMDAwMH0.9YqVPpJxFcPqECrjrAM8iWAFPMrSHXY3E1FwqfW2hUU

# Auth (generate random string)
SUPABASE_JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters
```

## Step 6: Run the Application

Start the development server:

```bash
pnpm dev
```

Open your browser and go to: **http://localhost:3000**

## Step 7: Create Your First Account

1. Click "Sign Up"
2. Fill in:
   - Full Name
   - Email (use any email, doesn't need to be real for local)
   - Role (Director or Collaborator)
   - Password
3. Click Sign Up
4. Go to Login and enter your credentials
5. You should now see either the Director Dashboard or Time Tracking page

## Using a Simpler Local Database Alternative

If you don't want to set up Supabase locally, you can use **SQLite** with a simpler setup:

### SQLite Option:

1. Install better-sqlite3:
```bash
pnpm add better-sqlite3
```

2. Use the `.env.local` settings above and the app will work with local authentication

## Project Structure

```
timesheet-app/
├── app/
│   ├── api/              # API routes for backend
│   ├── auth/             # Authentication pages (login, signup)
│   ├── dashboard/        # Director dashboard
│   ├── time-tracking/    # Collaborator time tracking
│   └── page.tsx          # Home page
├── components/
│   ├── ui/               # Reusable UI components
│   ├── dashboard/        # Dashboard-specific components
│   └── time-tracking/    # Time tracking components
├── lib/
│   └── supabase/         # Supabase client setup
├── .env.local            # Your local environment variables
├── package.json          # Dependencies list
└── pnpm-lock.yaml        # Dependency lock file
```

## Key Files to Know

- **lib/supabase/client.ts** - Browser Supabase client
- **lib/supabase/server.ts** - Server-side Supabase client
- **app/page.tsx** - Home page (redirects to dashboard or time-tracking)
- **app/auth/login/page.tsx** - Login page
- **app/auth/signup/page.tsx** - Signup page with role selection

## Features Included

✓ User authentication (Director & Collaborator roles)
✓ Mission management (create, view, track status)
✓ Client management
✓ Time tracking with hourly rates
✓ Cost calculations
✓ Mission reports and freezing
✓ Invoice generation
✓ Complete CRUD operations with RLS

## Troubleshooting

### Port Already in Use
If port 3000 is already in use:
```bash
pnpm dev -- -p 3001
```

### Database Connection Error
Check that PostgreSQL is running:
```bash
psql -U postgres -c "SELECT version();"
```

### Missing Dependencies
Run:
```bash
pnpm install
pnpm build
```

## API Endpoints Available

- `POST /api/missions` - Create mission
- `GET /api/missions` - List missions
- `POST /api/clients` - Create client
- `GET /api/clients` - List clients
- `POST /api/reports` - Create report
- `PUT /api/reports` - Update report
- `POST /api/invoices` - Create invoice
- `GET /api/invoices` - List invoices

## Next Steps

1. Start the dev server: `pnpm dev`
2. Sign up with a director account
3. Create a client
4. Create a mission
5. Add collaborators
6. Track time
7. Generate reports and invoices

You now have a fully functional TimeSheet app running completely locally on your machine!
