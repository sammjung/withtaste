import { Suspense } from "react"
import { BattleView } from "@/components/battle-view"
import { Header } from "@/components/header"
import { createClient } from "@/lib/supabase/server"
import { headers } from "next/headers"
import crypto from "crypto"

async function getInitialBattle() {
  const supabase = await createClient()
  
  // Get IP hash to check for existing votes
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "anonymous"
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex")
  
  // Get all active battles with their models
  const { data: battles, error } = await supabase
    .from('battles')
    .select(`
      *,
      battle_models(
        url_index,
        models(*)
      )
    `)
    .eq('active', true)

  if (error || !battles || battles.length === 0) {
    console.error('Error fetching battles:', error)
    return null
  }

  // Get battles the user has already voted on
  const { data: userVotes } = await supabase
    .from('votes')
    .select('battle_id')
    .eq('ip_hash', ipHash)

  const votedBattleIds = new Set(userVotes?.map(v => v.battle_id) || [])
  
  // Find battles the user hasn't voted on
  const unvotedBattles = battles.filter(battle => !votedBattleIds.has(battle.id))
  
  if (unvotedBattles.length === 0) {
    // User has voted on all battles - return null to show completion message
    return null
  }

  // Select random unvoted battle
  const randomBattle = unvotedBattles[Math.floor(Math.random() * unvotedBattles.length)]
  
  // Select two random URLs from the battle
  const urls = [
    { url: randomBattle.website_a_url, index: "A" },
    { url: randomBattle.website_b_url, index: "B" },
    ...(randomBattle.website_c_url ? [{ url: randomBattle.website_c_url, index: "C" }] : []),
    ...(randomBattle.website_d_url ? [{ url: randomBattle.website_d_url, index: "D" }] : []),
  ]

  // Shuffle and pick 2
  const shuffled = urls.sort(() => Math.random() - 0.5).slice(0, 2)
  
  // Get the models for these URLs
  interface BattleModel {
    url_index: string;
    models: {
      id: string;
      display_name: string;
      organization: string;
      logo_url: string | null;
    };
  }
  
  const modelA = randomBattle.battle_models.find((bm: BattleModel) => bm.url_index === shuffled[0].index)?.models
  const modelB = randomBattle.battle_models.find((bm: BattleModel) => bm.url_index === shuffled[1].index)?.models

  if (!modelA || !modelB) {
    return null
  }

  return {
    battleId: randomBattle.id,
    prompt: randomBattle.prompt,
    websiteA: {
      url: shuffled[0].url,
      model: {
        id: modelA.id,
        displayName: modelA.display_name,
        organization: modelA.organization,
        logoUrl: modelA.logo_url,
      },
    },
    websiteB: {
      url: shuffled[1].url,
      model: {
        id: modelB.id,
        displayName: modelB.display_name,
        organization: modelB.organization,
        logoUrl: modelB.logo_url,
      },
    },
  }
}

export default async function BattlePage() {
  const battleData = await getInitialBattle()

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Battle Arena</h1>
          <p className="text-lg text-gray-600">
            Vote for the better website. Your vote helps determine the rankings.
          </p>
        </div>

        <Suspense fallback={<div>Loading battle...</div>}>
          {battleData ? (
            <BattleView initialBattle={battleData} />
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2">All Battles Completed!</h2>
              <p className="text-gray-600">Thank you for voting! You've completed all available battles for today.</p>
              <p className="text-sm text-gray-500 mt-4">Check back later for new battles or view the leaderboard to see the current rankings.</p>
            </div>
          )}
        </Suspense>
      </main>
    </div>
  )
}