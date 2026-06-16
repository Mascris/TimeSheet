# TimeSheet App - COMPLETE LOCAL PACKAGE

This package contains EVERYTHING you need to run the TimeSheet application completely on your own machine.

## What You're Getting

A full-stack mission management and time tracking application with:

### Frontend (All Included)
- Modern UI with React 19 and Next.js 16
- Beautiful components using shadcn/ui
- Responsive design with Tailwind CSS
- Professional authentication screens

### Backend (All Included)
- REST API endpoints for all features
- Authentication system
- Database integration

### Database (All Included)
- PostgreSQL schema with 9 tables
- Row Level Security policies
- Proper indexing and relationships
- Ready-to-run SQL setup script

### Features (All Included)
✓ User registration and login
✓ Role-based access (Director/Collaborator)
✓ Client management
✓ Mission tracking with multiple status stages
✓ Time declaration and tracking
✓ Cost calculations with hourly rates
✓ Mission report generation
✓ Invoice creation
✓ PDF export capability

---

## What You Need on Your Machine

### Minimum Requirements:
- **RAM**: 4GB (8GB recommended)
- **Storage**: 500MB free space
- **Internet**: Required for initial download only

### Required Software (All Free):
1. **Node.js** - Download from https://nodejs.org/ (LTS version)
2. **PostgreSQL** - Download from https://www.postgresql.org/download/
3. **pnpm** - Installed via npm (runs automatically)

### Optional:
- **Docker** - For containerized setup

---

## Quick Start (3 Steps)

### For Mac/Linux Users:
```bash
cd timesheet-app
chmod +x start.sh
./start.sh
```

### For Windows Users:
```bash
cd timesheet-app
start.bat
```

### Or Manual:
```bash
# 1. Install dependencies
pnpm install

# 2. Set up database
psql -U postgres -d timesheet -f setup.sql

# 3. Start the app
pnpm dev
```

Then open: **http://localhost:3000**

---

## File Structure Overview

```
timesheet-app/
│
├── 📁 app/                          # All application pages and routes
│   ├── api/                         # Backend API endpoints
│   ├── auth/                        # Login and signup pages
│   ├── dashboard/                   # Director dashboard
│   ├── time-tracking/               # Collaborator interface
│   └── page.tsx                     # Home/redirect page
│
├── 📁 components/                   # Reusable UI components
│   ├── ui/                          # Base components (Button, Input, etc.)
│   ├── dashboard/                   # Dashboard-specific components
│   └── time-tracking/               # Time tracking components
│
├── 📁 lib/                          # Utilities and configuration
│   ├── supabase/                    # Auth configuration
│   └── utils.ts                     # Helper functions
│
├── 📄 package.json                  # All dependencies listed
├── 📄 setup.sql                     # Database schema (RUN THIS)
├── 📄 .env.local                    # Config file (YOU CREATE THIS)
├── 📄 docker-compose.yml            # Docker setup (optional)
├── 📄 Dockerfile                    # Docker build file
├── 📄 start.sh                      # Mac/Linux startup script
├── 📄 start.bat                     # Windows startup script
│
├── 📄 INSTALL.md                    # Installation guide
├── 📄 LOCAL_SETUP.md                # Detailed setup instructions
├── 📄 README.md                     # Feature documentation
├── 📄 QUICKSTART.md                 # Quick reference
└── 📄 COMPLETE_PACKAGE.md           # This file
```

---

## All Included Technologies

**Frontend:**
- Next.js 16 (React framework)
- React 19 (UI library)
- Tailwind CSS 4 (styling)
- shadcn/ui (component library)
- Lucide React (icons)
- Radix UI (accessible components)

**Backend:**
- Next.js API Routes
- Supabase Authentication
- PostgreSQL (database)

**Additional Libraries:**
- html2pdf.js (PDF generation)
- class-variance-authority (styling utilities)
- clsx (className utilities)

**All specified in package.json**

---

## Database Tables Included

1. **users** - User accounts and roles
2. **clients** - Client information
3. **missions** - Projects with budgets
4. **mission_collaborators** - Team assignments
5. **tasks** - Project subtasks
6. **collaborators** - Collaborator profiles
7. **time_declarations** - Hours logged
8. **mission_reports** - Project reports
9. **invoices** - Billing records

All with:
- Proper foreign key relationships
- Row Level Security (RLS)
- Performance indexes
- Automatic timestamps

---

## API Endpoints Included

```
POST   /api/missions          - Create mission
GET    /api/missions          - List missions
GET    /api/missions/[id]     - Get mission details

POST   /api/clients           - Create client
GET    /api/clients           - List clients

POST   /api/reports           - Create report
PUT    /api/reports           - Update/validate report
GET    /api/reports           - List reports

POST   /api/invoices          - Create invoice
GET    /api/invoices          - List invoices
PUT    /api/invoices          - Update invoice

POST   /api/time-declarations - Log hours
GET    /api/time-declarations - Get time logs
```

---

## Environment Configuration

All you need to do is create `.env.local`:

```env
# Database (local PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet

# Auth (dummy keys for local use)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
```

That's it!

---

## User Roles Explained

### Director
- Create and manage clients
- Create and manage missions
- Assign collaborators to missions
- View all time tracking
- Generate reports
- Create invoices
- Set hourly rates
- Access: `/dashboard`

### Collaborator
- View assigned missions
- Log time on missions
- View personal time history
- Access: `/time-tracking`

---

## First Time Setup Checklist

- [ ] Download and install Node.js
- [ ] Download and install PostgreSQL
- [ ] Download this project
- [ ] Open terminal in project folder
- [ ] Run `chmod +x start.sh` (Mac/Linux) or just `start.bat` (Windows)
- [ ] Wait for "Development server running" message
- [ ] Open http://localhost:3000
- [ ] Click "Sign Up"
- [ ] Create an account (choose Director or Collaborator)
- [ ] Log in
- [ ] Start using the app!

---

## Troubleshooting Quick Reference

| Problem | Solution |
|---------|----------|
| `psql: command not found` | PostgreSQL not installed or not in PATH |
| `Database already exists` | Database already created, continue |
| `Port 3000 in use` | Run `pnpm dev -- -p 3001` instead |
| `Cannot find module` | Run `pnpm install` again |
| `Blank screen` | Check browser console for errors |
| `404 on login` | Make sure to confirm email |

---

## Detailed Guides Included

1. **INSTALL.md** (309 lines)
   - Step-by-step installation
   - All 3 setup options
   - Troubleshooting guide

2. **LOCAL_SETUP.md** (332 lines)
   - Complete configuration
   - Database setup details
   - Docker alternative
   - Environment variables

3. **README.md** (199 lines)
   - Feature documentation
   - Architecture overview
   - File structure

4. **QUICKSTART.md** (124 lines)
   - Quick reference
   - First time usage
   - Common tasks

---

## Running the App Later

After restarting your computer:

```bash
# 1. Navigate to project
cd /path/to/timesheet-app

# 2. Make sure PostgreSQL is running

# 3. Start the app
pnpm dev

# 4. Open browser
# http://localhost:3000
```

---

## What's Different Locally?

✓ **No internet required** - Everything runs on your machine
✓ **Your data stays local** - Nothing uploaded to cloud
✓ **No subscriptions** - Completely free
✓ **Full control** - Modify code as needed
✓ **Privacy** - Complete data privacy

---

## Security Notes

When running locally:
- Authentication still uses secure Supabase methods
- Database has Row Level Security enabled
- Passwords are hashed and salted
- Sessions are encrypted
- All data stays on your machine

---

## Getting Started Now

1. **Get the prerequisites:**
   - Install Node.js from https://nodejs.org/
   - Install PostgreSQL from https://www.postgresql.org/download/

2. **Run startup script:**
   - Mac/Linux: `./start.sh`
   - Windows: `start.bat`

3. **Open browser:**
   - http://localhost:3000

4. **Sign up and start using!**

---

## Need Help?

Read these files in this order:
1. `INSTALL.md` - Installation issues
2. `LOCAL_SETUP.md` - Configuration help
3. `README.md` - Feature questions
4. `QUICKSTART.md` - Quick reference

---

## Summary

You have everything needed to run a professional mission management and time tracking application completely on your own machine. No cloud services. No internet required after initial setup. Complete privacy and control of your data.

**Total setup time: 5-10 minutes**
**Everything included: Yes**
**Cost: Free**

Enjoy TimeSheet! 🚀
