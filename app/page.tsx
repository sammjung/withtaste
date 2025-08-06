import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { LeaderboardTable } from "@/components/leaderboard-table"
import { StatsCards } from "@/components/stats-cards"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Swords } from "lucide-react"
import Link from "next/link"

async function getLeaderboardData() {
  const supabase = await createClient()

  // Get models with their ratings
  const { data: modelsWithRatings, error: modelsError } = await supabase
    .from('models')
    .select(`
      *,
      elo_ratings!inner(*)
    `)
    .eq('active', true)
    .order('rating', { foreignTable: 'elo_ratings', ascending: false })

  if (modelsError) {
    console.error('Error fetching models:', modelsError)
    return { models: [], stats: { totalVotes: 0, totalBattles: 0, activeModels: 0 } }
  }

  // Get stats
  const [votesResult, battlesResult, modelsCountResult] = await Promise.all([
    supabase.from('votes').select('*', { count: 'exact', head: true }),
    supabase.from('battles').select('*', { count: 'exact', head: true }).eq('active', true),
    supabase.from('models').select('*', { count: 'exact', head: true }).eq('active', true),
  ])

  return {
    models: modelsWithRatings?.map((model, index) => ({
      rank: index + 1,
      id: model.id,
      name: model.name,
      displayName: model.display_name,
      organization: model.organization,
      logoUrl: model.logo_url,
      rating: model.elo_ratings?.rating || 1200,
      winRate: model.elo_ratings?.win_rate || 0,
      gamesPlayed: model.elo_ratings?.games_played || 0,
      uncertainty: model.elo_ratings?.uncertainty || 350,
    })) || [],
    stats: {
      totalVotes: votesResult.count || 0,
      totalBattles: battlesResult.count || 0,
      activeModels: modelsCountResult.count || 0,
    },
  }
}

export default async function Home() {
  const { models, stats } = await getLeaderboardData()

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            WebBuilder Arena
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Compare AI website builders head-to-head. Vote on real examples and help the community find the best tools.
          </p>
          <Link href="/battle">
            <Button size="lg" className="gap-2">
              <Swords className="w-5 h-5" />
              Start Voting
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <Suspense fallback={<div>Loading stats...</div>}>
          <StatsCards stats={stats} />
        </Suspense>

        {/* Leaderboard */}
        <div className="mt-12">
          <div className="mb-6">
            <h2 className="text-3xl font-bold mb-2">Leaderboard</h2>
            <p className="text-gray-600">
              Rankings based on {stats.totalVotes.toLocaleString()} community votes
            </p>
          </div>
          
          <Suspense fallback={<div>Loading leaderboard...</div>}>
            <LeaderboardTable models={models} />
          </Suspense>
        </div>
      </main>
    </div>
  )
}