import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

async function checkBattleModels() {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  
  // Check battles with their models
  const { data: battles, error } = await client
    .from('battles')
    .select(`
      *,
      battle_models(
        url_index,
        models(*)
      )
    `)
    .eq('active', true)
  
  console.log('Battles with models:')
  battles?.forEach((battle, i) => {
    console.log(`\nBattle ${i + 1}:`)
    console.log('  ID:', battle.id)
    console.log('  Prompt:', battle.prompt)
    console.log('  Battle models:', battle.battle_models?.length || 0)
    
    if (battle.battle_models) {
      battle.battle_models.forEach((bm: any) => {
        console.log(`    - URL ${bm.url_index}: ${bm.models?.display_name || 'NO MODEL'}`)
      })
    }
    
    // Check if we can select two models
    const urls = [
      { url: battle.website_a_url, index: "A" },
      { url: battle.website_b_url, index: "B" },
      ...(battle.website_c_url ? [{ url: battle.website_c_url, index: "C" }] : []),
      ...(battle.website_d_url ? [{ url: battle.website_d_url, index: "D" }] : []),
    ]
    
    const shuffled = urls.sort(() => Math.random() - 0.5).slice(0, 2)
    
    const modelA = battle.battle_models?.find((bm: any) => bm.url_index === shuffled[0].index)?.models
    const modelB = battle.battle_models?.find((bm: any) => bm.url_index === shuffled[1].index)?.models
    
    console.log(`  Can create battle: ${!!modelA && !!modelB}`)
    if (!modelA || !modelB) {
      console.log(`  Missing models for indices: ${shuffled[0].index}, ${shuffled[1].index}`)
    }
  })
}

checkBattleModels()