"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import crypto from "crypto"

interface VoteInput {
  battleId: string
  winnerModelId: string
  loserModelId: string
}

export async function submitVote(input: VoteInput & { votedBattleIds?: string[] }) {
  try {
    const supabase = await createClient()
    
    // Get IP hash for anonymous tracking
    const headersList = await headers()
    const ip = headersList.get("x-forwarded-for") || "anonymous"
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex")

    // Check if user has already voted on this battle
    const { data: existingVote } = await supabase
      .from('votes')
      .select('id')
      .eq('battle_id', input.battleId)
      .eq('ip_hash', ipHash)
      .single()

    if (existingVote) {
      // User has already voted on this battle, get next one
      const nextBattle = await getNextUnvotedBattle([...(input.votedBattleIds || []), input.battleId])
      return { success: true, nextBattle, alreadyVoted: true }
    }

    // Create vote
    const { error: voteError } = await supabase
      .from('votes')
      .insert({
        battle_id: input.battleId,
        winner_model_id: input.winnerModelId,
        loser_model_id: input.loserModelId,
        ip_hash: ipHash,
      })

    if (voteError) {
      throw voteError
    }

    // Update ELO ratings
    await updateEloRatings(input.winnerModelId, input.loserModelId)

    // Get next battle that user hasn't voted on
    const nextBattle = await getNextUnvotedBattle([...(input.votedBattleIds || []), input.battleId])

    revalidatePath("/")
    revalidatePath("/battle")

    return { success: true, nextBattle }
  } catch (error) {
    console.error("Error submitting vote:", error)
    return { success: false, error: "Failed to submit vote" }
  }
}

export async function skipBattle(votedBattleIds: string[] = [], currentBattleId?: string) {
  try {
    const skippedIds = currentBattleId ? [...votedBattleIds, currentBattleId] : votedBattleIds
    const nextBattle = await getNextUnvotedBattle(skippedIds)
    return { success: true, nextBattle }
  } catch (error) {
    console.error("Error skipping battle:", error)
    return { success: false, error: "Failed to skip battle" }
  }
}

async function updateEloRatings(winnerId: string, loserId: string) {
  const adminSupabase = createAdminClient()
  const K = 32 // K-factor for ELO calculation

  // Get current ratings
  const [{ data: winnerRating }, { data: loserRating }] = await Promise.all([
    adminSupabase.from('elo_ratings').select('*').eq('model_id', winnerId).single(),
    adminSupabase.from('elo_ratings').select('*').eq('model_id', loserId).single(),
  ])

  if (!winnerRating || !loserRating) {
    throw new Error("Rating not found")
  }

  // Calculate expected scores
  const expectedWinner = 1 / (1 + Math.pow(10, (loserRating.rating - winnerRating.rating) / 400))
  const expectedLoser = 1 / (1 + Math.pow(10, (winnerRating.rating - loserRating.rating) / 400))

  // Calculate new ratings
  const newWinnerRating = winnerRating.rating + K * (1 - expectedWinner)
  const newLoserRating = loserRating.rating + K * (0 - expectedLoser)

  // Update ratings
  await Promise.all([
    adminSupabase
      .from('elo_ratings')
      .update({
        rating: newWinnerRating,
        games_played: winnerRating.games_played + 1,
        wins: winnerRating.wins + 1,
        win_rate: (winnerRating.wins + 1) / (winnerRating.games_played + 1),
        uncertainty: Math.max(50, winnerRating.uncertainty * 0.95), // Decrease uncertainty
      })
      .eq('model_id', winnerId),
    adminSupabase
      .from('elo_ratings')
      .update({
        rating: newLoserRating,
        games_played: loserRating.games_played + 1,
        losses: loserRating.losses + 1,
        win_rate: loserRating.wins / (loserRating.games_played + 1),
        uncertainty: Math.max(50, loserRating.uncertainty * 0.95), // Decrease uncertainty
      })
      .eq('model_id', loserId),
  ])
}

async function getRandomBattle() {
  const supabase = await createClient()
  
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
    return null
  }

  const randomBattle = battles[Math.floor(Math.random() * battles.length)]
  
  const urls = [
    { url: randomBattle.website_a_url, index: "A" },
    { url: randomBattle.website_b_url, index: "B" },
    ...(randomBattle.website_c_url ? [{ url: randomBattle.website_c_url, index: "C" }] : []),
    ...(randomBattle.website_d_url ? [{ url: randomBattle.website_d_url, index: "D" }] : []),
  ]

  const shuffled = urls.sort(() => Math.random() - 0.5).slice(0, 2)
  
  const modelA = randomBattle.battle_models.find((bm: { url_index: string }) => bm.url_index === shuffled[0].index)?.models
  const modelB = randomBattle.battle_models.find((bm: { url_index: string }) => bm.url_index === shuffled[1].index)?.models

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

async function getNextUnvotedBattle(votedBattleIds: string[] = []) {
  const supabase = await createClient()
  
  // Get IP hash to check for existing votes
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "anonymous"
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex")
  
  // Get all active battles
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
    return null
  }

  // Get battles the user has already voted on from the database
  const { data: userVotes } = await supabase
    .from('votes')
    .select('battle_id')
    .eq('ip_hash', ipHash)

  const votedBattleIdsFromDb = userVotes?.map(v => v.battle_id) || []
  
  // Combine session-tracked and database-tracked voted battles
  const allVotedIds = new Set([...votedBattleIds, ...votedBattleIdsFromDb])
  
  // Find battles the user hasn't voted on
  const unvotedBattles = battles.filter(battle => !allVotedIds.has(battle.id))
  
  if (unvotedBattles.length === 0) {
    // User has voted on all battles
    return null
  }

  // Select a random unvoted battle
  const randomBattle = unvotedBattles[Math.floor(Math.random() * unvotedBattles.length)]
  
  const urls = [
    { url: randomBattle.website_a_url, index: "A" },
    { url: randomBattle.website_b_url, index: "B" },
    ...(randomBattle.website_c_url ? [{ url: randomBattle.website_c_url, index: "C" }] : []),
    ...(randomBattle.website_d_url ? [{ url: randomBattle.website_d_url, index: "D" }] : []),
  ]

  const shuffled = urls.sort(() => Math.random() - 0.5).slice(0, 2)
  
  const modelA = randomBattle.battle_models.find((bm: { url_index: string }) => bm.url_index === shuffled[0].index)?.models
  const modelB = randomBattle.battle_models.find((bm: { url_index: string }) => bm.url_index === shuffled[1].index)?.models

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