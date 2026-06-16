# TimeSheet App - Complete Installation Guide

## Quick Start (Choose One Option)

### Option 1: Automated Setup (Recommended)

#### On Mac/Linux:
```bash
chmod +x start.sh
./start.sh
```

#### On Windows:
```bash
start.bat
```

This script will automatically:
- Check for required software
- Create the database
- Install dependencies
- Start the development server

---

### Option 2: Manual Setup

#### Step 1: Install Required Software

Download and install these on your machine:

1. **Node.js** (v18+)
   - Go to: https://nodejs.org/
   - Download LTS version
   - Run the installer

2. **PostgreSQL** (v14+)
   - Go to: https://www.postgresql.org/download/
   - Download for your operating system
   - Run the installer
   - Remember your postgres password (default: postgres)

3. **pnpm** (package manager)
   - Open terminal/command prompt
   - Run: `npm install -g pnpm`

#### Step 2: Set Up the Database

1. Open PostgreSQL command line (psql)
   - On Mac/Linux: `psql -U postgres`
   - On Windows: Open "SQL Shell (psql)" from Start menu

2. Create the database:
   ```sql
   CREATE DATABASE timesheet;
   \q
   ```

3. Run the schema setup:
   ```bash
   psql -U postgres -d timesheet -f setup.sql
   ```

#### Step 3: Clone/Download Project

If you have the files, navigate to the project folder:
```bash
cd /path/to/timesheet-app
```

#### Step 4: Create Environment File

Create a file named `.env.local` in the project root with:

```env
# Database Connection (Local PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet

# Authentication Keys
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MjAwMDAwMDAsImV4cCI6MTk0MDAwMDAwMH0.9YqVPpJxFcPqECrjrAM8iWAFPMrSHXY3E1FwqfW2hUU
SUPABASE_JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
```

#### Step 5: Install Dependencies

```bash
pnpm install
```

#### Step 6: Start the Application

```bash
pnpm dev
```

Open your browser and go to: **http://localhost:3000**

---

### Option 3: Docker Setup (No Installation Needed)

If you have Docker installed:

```bash
docker-compose up
```

That's it! The entire app will run in containers.

---

## Project Contents

Everything you need is included:

```
📁 timesheet-app/
├── 📁 app/                    # Application pages and routes
│   ├── 📁 api/               # Backend API endpoints
│   ├── 📁 auth/              # Login/signup pages
│   ├── 📁 dashboard/         # Director dashboard
│   ├── 📁 time-tracking/     # Collaborator time tracking
│   └── page.tsx              # Home page
│
├── 📁 components/            # Reusable components
│   ├── 📁 ui/               # Button, Input, Card, etc.
│   ├── 📁 dashboard/        # Dashboard components
│   └── 📁 time-tracking/    # Time tracking components
│
├── 📁 lib/                   # Utilities and helpers
│   ├── 📁 supabase/        # Auth configuration
│   └── utils.ts             # Helper functions
│
├── 📁 public/               # Static assets
│
├── 📄 package.json          # Dependencies list
├── 📄 .env.local            # Your local config (you create this)
├── 📄 setup.sql             # Database schema
├── 📄 docker-compose.yml    # Docker configuration
├── 📄 Dockerfile            # Docker build file
├── 📄 start.sh              # Linux/Mac startup script
├── 📄 start.bat             # Windows startup script
│
└── 📄 README.md             # Project documentation
```

## All Dependencies Included

The `package.json` includes:

**Frontend:**
- Next.js 16 (React framework)
- React 19 (UI library)
- Tailwind CSS (styling)
- shadcn/ui (components)
- Lucide React (icons)

**Backend:**
- Supabase (authentication)
- @supabase/ssr (auth helpers)

**Utilities:**
- html2pdf.js (PDF generation)
- Radix UI (accessible components)
- Class Variance Authority (styling)

All installed automatically when you run `pnpm install`

## Database Schema

The `setup.sql` file creates:

1. **users** - User accounts (directors/collaborators)
2. **clients** - Client information
3. **missions** - Projects/missions
4. **mission_collaborators** - Team assignments
5. **tasks** - Mission subtasks
6. **time_declarations** - Hours logged
7. **mission_reports** - Project reports
8. **invoices** - Billing information

All with proper relationships and security.

## Features Available

✅ User Registration & Login
✅ Director & Collaborator Roles
✅ Client Management
✅ Mission Creation & Management
✅ Time Tracking
✅ Cost Calculations
✅ Report Generation
✅ Invoice Creation
✅ PDF Export
✅ All Data Stored Locally

## First Time Usage

1. **Sign Up**
   - Go to http://localhost:3000/auth/signup
   - Choose "Director" or "Collaborator" role
   - Create account

2. **Log In**
   - Go to http://localhost:3000/auth/login
   - Enter your credentials

3. **For Directors:**
   - Create clients
   - Create missions
   - Assign collaborators
   - View time tracking
   - Generate reports
   - Create invoices

4. **For Collaborators:**
   - Log hours on missions
   - View mission details
   - Track time history

## Troubleshooting

### Port 3000 Already in Use?
```bash
pnpm dev -- -p 3001
```

### Database Connection Failed?
Check PostgreSQL is running:
```bash
psql -U postgres -c "SELECT version();"
```

### Dependencies Installation Failed?
Clear and reinstall:
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Windows psql Not Found?
Add PostgreSQL to PATH:
- Find PostgreSQL installation (usually `C:\Program Files\PostgreSQL\15\bin`)
- Add to System Environment Variables PATH
- Restart terminal

## Environment Variables Explained

```env
# DATABASE_URL - How to connect to PostgreSQL
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet
# Format: postgresql://[username]:[password]@[host]:[port]/[database]

# NEXT_PUBLIC_SUPABASE_URL - Auth service URL (local)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321

# NEXT_PUBLIC_SUPABASE_ANON_KEY - Public auth key
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh... (dummy key for local)

# SUPABASE_JWT_SECRET - Secret for session tokens
SUPABASE_JWT_SECRET=your-secret-key-min-32-chars
```

## File Locations on Your Machine

**On Mac/Linux:**
```
~/timesheet-app/          # Project folder
~/Library/PostgreSQL/     # PostgreSQL data (if installed)
```

**On Windows:**
```
C:\Users\[YourName]\timesheet-app\     # Project folder
C:\Program Files\PostgreSQL\           # PostgreSQL installation
```

## Stopping the Application

Press `Ctrl+C` in the terminal running `pnpm dev`

To stop Docker:
```bash
docker-compose down
```

## Starting Again Later

After restarting your machine:

1. Make sure PostgreSQL is running
2. Navigate to project folder
3. Run: `pnpm dev`
4. Open: http://localhost:3000

## Getting Help

Check these files for more information:
- `LOCAL_SETUP.md` - Detailed setup guide
- `README.md` - Feature documentation
- `QUICKSTART.md` - Quick reference

## You're All Set!

Everything is now running completely on your machine. No cloud services needed. All data stored locally in your PostgreSQL database.

Enjoy using TimeSheet! 🎉
