import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const supabase = createAdminClient()
    
    // Test creating a model with a unique name
    const testModel = {
      name: `test-model-${Date.now()}`,
      display_name: 'Test Model',
      organization: 'Test Org',
      logo_url: null,
      description: null,
      website_url: null,
      category: 'general',
      active: true
    }
    
    console.log('Attempting to create model:', testModel)
    
    // Try to create the model
    const { data: model, error: modelError } = await supabase
      .from('models')
      .insert(testModel)
      .select()
      .single()
    
    if (modelError) {
      return NextResponse.json({
        success: false,
        step: 'model_creation',
        error: modelError.message,
        code: modelError.code,
        details: modelError
      })
    }
    
    console.log('Model created:', model)
    
    // Try to create ELO rating
    const { data: rating, error: ratingError } = await supabase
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
      .select()
      .single()
    
    if (ratingError) {
      // Clean up
      await supabase.from('models').delete().eq('id', model.id)
      
      return NextResponse.json({
        success: false,
        step: 'elo_rating_creation',
        error: ratingError.message,
        code: ratingError.code,
        details: ratingError
      })
    }
    
    return NextResponse.json({
      success: true,
      model,
      rating
    })
  } catch (error) {
    console.error('Test create model error:', error)
    return NextResponse.json({
      success: false,
      step: 'exception',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}