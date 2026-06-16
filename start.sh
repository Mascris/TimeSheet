#!/bin/bash

# Add user-local node_modules bin to PATH (for pnpm installed without sudo)
export PATH="$HOME/.local/node_modules/.bin:$HOME/.local/bin:$PATH"

echo "🚀 TimeSheet App - Local Setup"
echo "=============================="
echo ""

# Stop Docker app container if it is running (common after reboot).
# It binds port 3000 and creates a root-owned .next via the bind mount.
if command -v docker &>/dev/null && docker ps --format '{{.Names}}' 2>/dev/null | grep -qx 'timesheet-app'; then
  echo "⚠️  Docker container 'timesheet-app' is running and using port 3000."
  echo "   Stopping it so local dev can use port 3000..."
  docker stop timesheet-app >/dev/null
  echo "✓ Stopped timesheet-app"
fi

# Remove root-owned .next directory (created by Docker bind mount)
if [ -d ".next" ] && [ "$(stat -c '%U' .next 2>/dev/null)" = "root" ]; then
  echo "⚠️  The .next directory is owned by root (created by Docker)."
  echo "   Removing it to avoid permission errors..."
  if command -v docker &>/dev/null; then
    docker run --rm -v "$(pwd)":/app alpine rm -rf /app/.next
    echo "✓ Removed root-owned .next"
  else
    echo "❌ Could not remove .next automatically. Please run:"
    echo "   sudo rm -rf .next"
    exit 1
  fi
fi

# Final port check
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 || ss -tln 2>/dev/null | grep -q ':3000 '; then
  echo "❌ Port 3000 is still in use. Stop the process using it, then run ./start.sh again."
  exit 1
fi

# Check if Node.js is installed
if ! command -v node &>/dev/null; then
  echo "❌ Node.js is not installed. Please download from https://nodejs.org/"
  exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Check if pnpm is installed, install without sudo if needed
if ! command -v pnpm &>/dev/null; then
  echo "📦 Installing pnpm..."
  # Try global install first, then fall back to user-local install
  if npm install -g pnpm 2>/dev/null; then
    echo "✓ pnpm installed globally"
  else
    echo "⚠️  Global install failed (no sudo). Installing pnpm for current user..."
    npm install --prefix "$HOME/.local" pnpm 2>/dev/null
    export PATH="$HOME/.local/bin:$HOME/.local/node_modules/.bin:$PATH"
  fi
fi

# Re-check pnpm
if ! command -v pnpm &>/dev/null; then
  # Try npx as last resort
  echo "⚠️  pnpm not found in PATH, using npx pnpm instead..."
  PNPM="npx pnpm"
else
  PNPM="pnpm"
  echo "✓ pnpm version: $(pnpm --version)"
fi

# pnpm 11 enforces a supply-chain minimum release age by default.
# This flag disables it so recently-published packages (e.g. @supabase/*) are allowed.
PNPM_FLAGS="--config.minimumReleaseAge=0"

# Database setup
echo ""
echo "📦 Setting up database..."

DB_SETUP_DONE=false

# Check if Docker Postgres is running (port 5432 reachable)
if command -v docker &>/dev/null && docker compose ps 2>/dev/null | grep -q "postgres.*healthy\|postgres.*Up"; then
  echo "✓ Detected Docker PostgreSQL — skipping local DB setup (already managed by Docker)"
  DB_SETUP_DONE=true
fi

# Try local PostgreSQL if Docker is not handling it
if [ "$DB_SETUP_DONE" = false ]; then
  if command -v psql &>/dev/null && psql -U postgres -c "SELECT 1" &>/dev/null; then
    psql -U postgres -c "CREATE DATABASE timesheet;" 2>/dev/null || echo "✓ Database already exists"
    if [ -f "setup.sql" ]; then
      echo "📦 Creating tables..."
      psql -U postgres -d timesheet -f setup.sql
    fi
    DB_SETUP_DONE=true
  fi
fi

if [ "$DB_SETUP_DONE" = false ]; then
  echo "⚠️  No running PostgreSQL found. The app will start but DB features may not work."
  echo "   → To start PostgreSQL with Docker: docker compose up -d"
  echo "   → Then run ./start.sh again, or just run: $PNPM dev"
fi

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
  echo ""
  echo "🔐 Creating .env.local..."
  cat >.env.local <<EOF
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/timesheet
NEXT_PUBLIC_SUPABASE_URL=http://localhost:3000/api/supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MjAwMDAwMDAsImV4cCI6MTk0MDAwMDAwMH0.9YqVPpJxFcPqECrjrAM8iWAFPMrSHXY3E1FwqfW2hUU
SUPABASE_JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
EOF
  echo "✓ Created .env.local"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
$PNPM $PNPM_FLAGS install

# Start the dev server
echo ""
echo "✅ All set! Starting development server..."
echo ""
echo "🌐 Open http://localhost:3000 in your browser"
echo ""

$PNPM $PNPM_FLAGS dev
