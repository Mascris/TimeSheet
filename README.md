# TimeSheet - Mission Management & Time Tracking Application

A complete full-stack mission management and time tracking application built with Next.js 16, Supabase, and Tailwind CSS.

## Features

### Authentication & Authorization
- Email/password authentication with Supabase
- Role-based signup (Director or Collaborator)
- Secure session management with Row Level Security (RLS)
- Email confirmation before account activation

### For Directors
- **Dashboard**: Manage all missions with real-time updates
- **Clients**: Create and manage client contacts
- **Missions**: Create missions, assign collaborators, track budget vs costs
- **Reports**: Generate mission reports and validate before invoicing
- **Invoices**: Create invoices from reports and track payment status
- **Settings**: Configure hourly rates for collaborators

### For Collaborators
- **Time Tracking**: Log hours on assigned missions
- **Mission View**: See all missions you're assigned to
- **History**: Track all your time entries and hours

### Core Functionality
- Real-time cost calculations based on hourly rates
- Mission lifecycle: Planning → Execution → Report → Invoiced
- Automatic mission freezing when report is validated
- Budget tracking with margins
- Role-based access control with database-level security

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Authentication**: Supabase Auth with email/password
- **Database**: PostgreSQL with Row Level Security
- **Real-time**: Supabase subscriptions

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project with:
  - Database created
  - Auth enabled
  - Environment variables configured

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables in your Vercel project (or create `.env.local`):
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
```

3. The database schema is automatically set up via Supabase migrations

4. Start the development server:
```bash
pnpm dev
```

Visit `http://localhost:3000`

## User Flows

### New Director Account
1. Go to signup page
2. Select "Director" role
3. Confirm email
4. Log in to access dashboard
5. Create clients and missions
6. Assign collaborators to missions
7. Track time and generate invoices

### New Collaborator Account
1. Go to signup page
2. Select "Collaborator" role
3. Confirm email
4. Log in to access time tracking
5. Log hours on assigned missions
6. View time history

## Database Schema

The app includes 9 interconnected tables with proper RLS policies:

- `users` - User profiles with roles and rates
- `clients` - Client information (Director-owned)
- `collaborators` - Collaborator assignments
- `missions` - Mission details and status
- `mission_collaborators` - Assignment tracking
- `tasks` - Mission subtasks
- `time_declarations` - Time log entries
- `mission_reports` - Mission reports with costs
- `invoices` - Invoice records

All tables have RLS policies enforcing role-based access:
- Directors can only see their own data
- Collaborators can only see missions they're assigned to
- Directors see all time logs for their missions

## API Routes

### Missions
- `GET /api/missions` - List director's missions
- `POST /api/missions` - Create new mission
- `PUT /api/missions/[id]` - Update mission
- `DELETE /api/missions/[id]` - Delete mission

### Clients
- `GET /api/clients` - List director's clients
- `POST /api/clients` - Create new client

### Reports
- `GET /api/reports` - List mission reports
- `POST /api/reports` - Create new report
- `PUT /api/reports` - Update/validate report

### Invoices
- `GET /api/invoices` - List director's invoices
- `POST /api/invoices` - Create new invoice

### Time Tracking
- `GET /api/time-declarations` - List time entries
- `POST /api/time-declarations` - Log time
- `PUT /api/time-declarations/[id]` - Update time entry

## Troubleshooting

### 404 on Login
- Make sure your email is confirmed in Supabase Auth
- Check that environment variables are correctly set
- Clear browser cookies and try again

### Can't Create Missions
- Verify you're logged in as a Director
- Check that clients exist for your account
- Check browser console for RLS policy errors

### Time Entries Not Showing
- Verify the mission is in "Execution" status
- Check that you're assigned as a collaborator
- Verify RLS policies allow access

## Development

### Adding New Features
1. Update database schema via Supabase SQL
2. Update RLS policies if needed
3. Create API routes in `/app/api`
4. Build components in `/components`
5. Add pages in `/app`

### Running Tests
```bash
pnpm test
```

### Building for Production
```bash
pnpm build
pnpm start
```

## Deployment

Deploy to Vercel:
1. Connect your GitHub repository
2. Add environment variables in Vercel settings
3. Deploy!

The app automatically connects to your Supabase instance via environment variables.

## Security Notes

- All data access is protected by RLS policies at the database level
- User passwords are hashed by Supabase Auth
- Session tokens are secure and httpOnly
- Email confirmation required before account activation
- No sensitive data stored in client-side storage

## Support

For issues or questions, check the Supabase documentation or create an issue in the repository.

## License

MIT
