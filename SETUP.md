# Quick Setup Guide

## 1. Database Setup (Required First!)

Before using the application, you need to create the database tables in Supabase:

1. Go to your Supabase project: https://supabase.com/dashboard/project/ymomvycodiinudoywpqc
2. Click on "SQL Editor" in the left sidebar
3. Click "New query"
4. Copy ALL contents from `supabase/schema.sql` 
5. Paste it into the SQL editor
6. Click "Run" (or press Cmd/Ctrl + Enter)

You should see a success message saying the tables were created.

## 2. Seed Initial Data

After creating the tables, run this command in your terminal:

```bash
npm run db:seed
```

This will add the initial AI models (Bolt, Lovable, v0, etc.) to your database.

## 3. Access the Application

Your app is now running at: **http://localhost:3000**

### Pages Available:
- **Homepage** (http://localhost:3000) - View the leaderboard
- **Battle** (http://localhost:3000/battle) - Vote between websites
- **Recent Votes** (http://localhost:3000/recent) - See recent voting activity
- **Admin** (http://localhost:3000/admin) - Manage battles and models

## 4. Creating Your First Battle

Since the database is empty, you'll need to create battles:

1. Go to http://localhost:3000/admin
2. Enter a prompt (e.g., "Create a landing page for a SaaS product")
3. Add at least 2 website URLs
4. Select which model created each website
5. Click "Create Battle"

Now users can vote on http://localhost:3000/battle!

## Troubleshooting

If you see any errors:
1. Make sure you ran the SQL schema in Supabase first
2. Check that your `.env` file has the correct Supabase credentials
3. Try running `npm run db:seed` again if models are missing