import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  try {
    const supabase = createAdminClient()
    
    // Test if we can query the models table
    const { data: models, error: modelsError } = await supabase
      .from('models')
      .select('*')
      .limit(1)
    
    // Test if we can query the elo_ratings table
    const { data: ratings, error: ratingsError } = await supabase
      .from('elo_ratings')
      .select('*')
      .limit(1)
    
    return NextResponse.json({
      success: true,
      modelsTable: modelsError ? `Error: ${modelsError.message}` : 'OK',
      ratingsTable: ratingsError ? `Error: ${ratingsError.message}` : 'OK',
      modelsCount: models?.length || 0,
      ratingsCount: ratings?.length || 0,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}