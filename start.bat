@echo off
echo.
echo 🚀 TimeSheet App - Local Setup
echo ==============================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please download from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js installed

REM Check if pnpm is installed
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo 📦 Installing pnpm...
    npm install -g pnpm
)

echo ✓ pnpm installed

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  PostgreSQL is not installed.
    echo    Please download from https://www.postgresql.org/download/
    echo.
    echo    Alternatively, you can use Docker:
    echo    docker-compose up -d
    pause
    exit /b 1
)

echo ✓ PostgreSQL installed

REM Create database
echo.
echo 📦 Setting up database...
psql -U postgres -c "CREATE DATABASE timesheet;" 2>nul

REM Run SQL setup
if exist setup.sql (
    echo 📦 Creating tables...
    psql -U postgres -d timesheet -f setup.sql
)

REM Create .env.local if it doesn't exist
if not exist .env.local (
    echo.
    echo 🔐 Creating .env.local...
    (
        echo DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet
        echo NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
        echo NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MjAwMDAwMDAsImV4cCI6MTk0MDAwMDAwMH0.9YqVPpJxFcPqECrjrAM8iWAFPMrSHXY3E1FwqfW2hUU
        echo SUPABASE_JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
    ) > .env.local
    echo ✓ Created .env.local
)

REM Install dependencies
echo.
echo 📦 Installing dependencies...
pnpm install

REM Start the dev server
echo.
echo ✅ All set! Starting development server...
echo.
echo 🌐 Open http://localhost:3000 in your browser
echo.

pnpm dev

pause
