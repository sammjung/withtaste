# WebBuilder Arena

A head-to-head comparison platform for AI website builders, inspired by LMArena. Vote on real website examples and help the community discover the best AI-powered website building tools.

## Features

- **Leaderboard**: View rankings based on ELO ratings
- **Battle System**: Compare two websites side-by-side and vote
- **Real-time Updates**: See recent votes and live rankings
- **Admin Dashboard**: Manage battles and models
- **ELO Rating System**: Fair and competitive ranking algorithm
- **Modern UI**: Clean, responsive design with animations

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS + shadcn/ui
- **Language**: TypeScript
- **State Management**: Zustand
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account (free tier works)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/webbuilder-arena.git
cd webbuilder-arena
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Update the `.env` file with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

4. Set up the database:
   - Go to your Supabase dashboard
   - Navigate to SQL Editor
   - Run the schema from `supabase/schema.sql`
   - Then seed initial data:
   ```bash
   npm run db:seed
   ```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Usage

### For Users

1. Visit the homepage to see the current leaderboard
2. Click "Start Voting" to compare websites
3. Vote for the better website in each battle
4. View recent votes to see community activity

### For Admins

1. Navigate to `/admin` to access the dashboard
2. Create new battles with up to 4 website variations
3. Manage models (enable/disable)
4. Monitor voting activity

## Database Schema

- **Models**: AI website builders (Bolt, Lovable, v0, etc.)
- **Battles**: Prompts with multiple website implementations
- **Votes**: User votes linking battles to winning/losing models
- **ELO Ratings**: Competitive ratings for each model

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License