import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

async function checkBattles() {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  // Check battles
  const { data: battles, error: battlesError } = await client
    .from('battles')
    .select('*')
  
  console.log('Total battles:', battles?.length || 0)
  console.log('Active battles:', battles?.filter(b => b.active).length || 0)
  
  if (battles && battles.length > 0) {
    console.log('\nFirst battle:', battles[0])
  }
  
  // Check battle_models
  const { data: battleModels, error: bmError } = await client
    .from('battle_models')
    .select('*')
  
  console.log('\nTotal battle_models:', battleModels?.length || 0)
  
  // Check models
  const { data: models, error: modelsError } = await client
    .from('models')
    .select('*')
  
  console.log('Total models:', models?.length || 0)
  console.log('Active models:', models?.filter(m => m.active).length || 0)
}

checkBattles()