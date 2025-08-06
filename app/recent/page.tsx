import { Suspense } from "react"
import { Header } from "@/components/header"
import { RecentVotesList } from "@/components/recent-votes-list"
import { createClient } from "@/lib/supabase/server"

async function getRecentVotes(limit = 50) {
  const supabase = await createClient()
  
  const { data: votes, error } = await supabase
    .from('votes')
    .select(`
      *,
      battles(*),
      winner_model:models!winner_model_id(*),
      loser_model:models!loser_model_id(*)
    `)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching recent votes:', error)
    return []
  }

  return votes?.map(vote => ({
    id: vote.id,
    createdAt: new Date(vote.created_at),
    battle: {
      prompt: vote.battles.prompt,
    },
    winnerModel: {
      id: vote.winner_model.id,
      displayName: vote.winner_model.display_name,
      organization: vote.winner_model.organization,
      logoUrl: vote.winner_model.logo_url,
    },
    loserModel: {
      id: vote.loser_model.id,
      displayName: vote.loser_model.display_name,
      organization: vote.loser_model.organization,
      logoUrl: vote.loser_model.logo_url,
    },
  })) || []
}

export default async function RecentVotesPage() {
  const recentVotes = await getRecentVotes()

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recent Votes</h1>
          <p className="text-gray-600">
            Live feed of community votes and battle results
          </p>
        </div>

        <Suspense fallback={<div>Loading recent votes...</div>}>
          <RecentVotesList votes={recentVotes} />
        </Suspense>
      </main>
    </div>
  )
}