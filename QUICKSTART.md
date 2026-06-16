# TimeSheet Application - Quick Start Guide

## Getting Started

### 1. Sign Up
- Navigate to http://localhost:3000/auth/signup
- Fill in your details:
  - **Full Name**: Your name
  - **Email**: Your email address
  - **Role**: Choose either:
    - **Director**: Manage missions, clients, and generate invoices
    - **Collaborator**: Track time and log hours on projects
  - **Password**: Create a secure password
- Click "Sign up"
- Check your email to confirm your account

### 2. Login
- Go to http://localhost:3000/auth/login
- Enter your email and password
- You'll be automatically redirected to your dashboard

## Director Features

### Dashboard
- View all your missions
- See mission status, client names, and budgets
- Create new missions with clients

### Create a Mission
1. Click "New Mission" button
2. Fill in mission details:
   - Mission Title
   - Select Client (create clients first if needed)
   - Add Budget and Margin %
3. Click "Create Mission"

### Manage Clients
1. Go to "Clients" section
2. Click "New Client" to add a client
3. Fill in client details:
   - Company Name
   - Contact Person
   - Email
   - Phone

### View Mission Details
1. Click on any mission to view details
2. See:
   - Time declarations from collaborators
   - Total hours logged
   - Cost calculations
   - Margin analysis

### Create Reports
1. Go to "Reports" section
2. For missions in "Execution" status, click "Create Report"
3. Review the report showing:
   - Total hours
   - Total cost
   - Provisional cost with margins
4. Click "Validate" to finalize the report

### Generate Invoices
1. Go to "Reports" section
2. Find a "Validated" report
3. Click "Create Invoice"
4. Go to "Invoices" section
5. View and manage your invoices

### Configure Hourly Rates
1. Go to "Settings"
2. Set your hourly rates:
   - Senior Rate: Rate for senior-level work
   - Junior Rate: Rate for junior-level work
3. These rates apply to future missions

## Collaborator Features

### Time Tracking Dashboard
- View missions you're assigned to
- Log hours for each mission

### Log Hours
1. Select a mission from the dropdown
2. Enter hours worked
3. Select the date
4. Add optional notes
5. Click "Log Hours"

### View Time History
- See all your time declarations
- Review hours logged per mission
- Check dates and notes

## Mission Lifecycle

1. **Planning**: Mission created, awaiting work
2. **Execution**: Work in progress, hours being logged
3. **Report**: Director reviews and validates time/costs
4. **Invoiced**: Invoice generated and sent to client

## Important Notes

- Missions are **frozen** when a report is validated (no more edits)
- Hourly rates apply only to new missions created after the rate is set
- Previously validated missions keep their original rates locked in
- All data is securely stored with role-based access control

## Troubleshooting

### Getting a 404 error after login?
- The app now has improved error handling
- If you see an error message, note what it says and try logging in again
- Ensure your account was properly confirmed via email

### Can't see a mission you created?
- Only directors can see and create missions
- Collaborators can only see missions they've been assigned to

### Hourly rates not applying?
- Rates only apply to new missions created after setting them
- Existing missions keep their original rates
- This is by design to prevent retroactive changes to validated work
