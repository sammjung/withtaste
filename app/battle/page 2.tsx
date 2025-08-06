import { Suspense } from "react"
import { BattleView } from "@/components/battle-view"
import { Header } from "@/components/header"
import { createClient } from "@/lib/supabase/server"

async function getRandomBattle() {
  const supabase = await createClient()
  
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

  // Select random battle
  const randomBattle = battles[Math.floor(Math.random() * battles.length)]
  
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
  const modelA = randomBattle.battle_models.find((bm: any) => bm.url_index === shuffled[0].index)?.models
  const modelB = randomBattle.battle_models.find((bm: any) => bm.url_index === shuffled[1].index)?.models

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
  const battleData = await getRandomBattle()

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
              <p className="text-gray-500">No battles available at the moment.</p>
            </div>
          )}
        </Suspense>
      </main>
    </div>
  )
}