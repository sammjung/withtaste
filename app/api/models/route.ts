import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: models, error } = await supabase
      .from('models')
      .select('id, name, display_name')
      .eq('active', true)
      .order('display_name')

    if (error) {
      throw error
    }

    return NextResponse.json({ 
      models: models?.map(m => ({
        id: m.id,
        name: m.name,
        displayName: m.display_name
      })) || [] 
    })
  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json({ models: [] }, { status: 500 })
  }
}