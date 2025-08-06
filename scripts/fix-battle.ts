import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

async function fixBattle() {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  // Deactivate the battle without models
  const { error } = await client
    .from('battles')
    .update({ active: false })
    .eq('id', 'f9366ce5-7d62-4e8a-a912-806182153c23')
  
  if (error) {
    console.error('Error deactivating battle:', error)
  } else {
    console.log('✅ Deactivated battle without models')
  }
  
  // Verify
  const { data: battles } = await client
    .from('battles')
    .select('id, prompt, active')
  
  console.log('\nAll battles:')
  battles?.forEach(b => {
    console.log(`- ${b.prompt.substring(0, 50)}... (active: ${b.active})`)
  })
}

fixBattle()