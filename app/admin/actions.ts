"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"

interface CreateBattleInput {
  prompt: string
  websiteAUrl: string
  websiteBUrl: string
  websiteCUrl?: string
  websiteDUrl?: string
  models: Array<{
    urlIndex: "A" | "B" | "C" | "D"
    modelId: string
  }>
}

interface CreateModelInput {
  name: string
  displayName: string
  organization: string
  logoUrl?: string
  description?: string
  websiteUrl?: string
  category?: string
}

export async function createBattle(input: CreateBattleInput) {
  try {
    const supabase = createAdminClient()
    
    // Create battle
    const { data: battle, error: battleError } = await supabase
      .from('battles')
      .insert({
        prompt: input.prompt,
        website_a_url: input.websiteAUrl,
        website_b_url: input.websiteBUrl,
        website_c_url: input.websiteCUrl,
        website_d_url: input.websiteDUrl,
      })
      .select()
      .single()

    if (battleError || !battle) {
      throw battleError || new Error('Failed to create battle')
    }

    // Create battle_models relations
    const { error: modelsError } = await supabase
      .from('battle_models')
      .insert(
        input.models.map((model) => ({
          battle_id: battle.id,
          model_id: model.modelId,
          url_index: model.urlIndex,
        }))
      )

    if (modelsError) {
      throw modelsError
    }

    revalidatePath("/admin")
    revalidatePath("/battle")

    return { success: true, battleId: battle.id }
  } catch (error) {
    console.error("Error creating battle:", error)
    return { success: false, error: "Failed to create battle" }
  }
}

export async function toggleModelActive(modelId: string, active: boolean) {
  try {
    const supabase = createAdminClient()
    
    const { error } = await supabase
      .from('models')
      .update({ active })
      .eq('id', modelId)

    if (error) {
      throw error
    }

    revalidatePath("/admin")
    revalidatePath("/")

    return { success: true }
  } catch (error) {
    console.error("Error toggling model active:", error)
    return { success: false, error: "Failed to update model" }
  }
}

export async function deleteBattle(battleId: string) {
  try {
    const supabase = createAdminClient()
    
    const { error } = await supabase
      .from('battles')
      .update({ active: false })
      .eq('id', battleId)

    if (error) {
      throw error
    }

    revalidatePath("/admin")
    revalidatePath("/battle")

    return { success: true }
  } catch (error) {
    console.error("Error deleting battle:", error)
    return { success: false, error: "Failed to delete battle" }
  }
}

export async function createModel(input: CreateModelInput) {
  console.log('createModel called with:', input)
  
  try {
    const supabase = createAdminClient()

    // Trim and validate input
    const trimmedInput = {
      name: input.name.trim(),
      display_name: input.displayName.trim(),
      organization: input.organization.trim(),
      logo_url: input.logoUrl?.trim() || null,
      description: input.description?.trim() || null,
      website_url: input.websiteUrl?.trim() || null,
      category: input.category || 'general',
    }

    // Validate required fields
    if (!trimmedInput.name || !trimmedInput.display_name || !trimmedInput.organization) {
      return { success: false, error: "Name, display name, and organization are required" }
    }

    // Create model
    const { data: model, error: modelError } = await supabase
      .from('models')
      .insert(trimmedInput)
      .select()
      .single()

    if (modelError || !model) {
      console.error('Error creating model:', modelError)
      // Return more specific error message
      if (modelError?.code === '23505') {
        return { success: false, error: "A model with this name already exists" }
      }
      return { success: false, error: modelError?.message || "Failed to create model" }
    }

    // Initialize ELO rating for the new model
    const { error: eloError } = await supabase
      .from('elo_ratings')
      .insert({
        model_id: model.id,
        rating: 1200,
        games_played: 0,
        wins: 0,
        losses: 0,
        win_rate: 0,
        uncertainty: 350
      })

    if (eloError) {
      console.error('Error creating ELO rating:', eloError)
      
      // Clean up the created model if ELO rating creation fails
      await supabase
        .from('models')
        .delete()
        .eq('id', model.id)
        
      return { success: false, error: `Failed to initialize rating: ${eloError.message}` }
    }

    revalidatePath("/admin")
    revalidatePath("/")

    return { success: true, modelId: model.id }
  } catch (error) {
    console.error("Error creating model:", error)
    return { success: false, error: "Failed to create model" }
  }
}