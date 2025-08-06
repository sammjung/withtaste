import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env' })

// Initialize Supabase client with service role key
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function main() {
  console.log('🌱 Starting seed...')

  // Clear existing data
  console.log('Clearing existing data...')
  await supabase.from('votes').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  await supabase.from('battle_models').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  await supabase.from('battles').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  await supabase.from('elo_ratings').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  await supabase.from('models').delete().neq('id', '00000000-0000-0000-0000-000000000000')

  // Create models
  console.log('Creating models...')
  const models = [
    {
      name: 'bolt',
      display_name: 'Bolt.new',
      organization: 'StackBlitz',
      logo_url: '/logos/bolt.svg',
      description: 'Full-stack web development in the browser',
      website_url: 'https://bolt.new',
      category: 'general'
    },
    {
      name: 'lovable',
      display_name: 'Lovable',
      organization: 'Lovable',
      logo_url: '/logos/lovable.svg',
      description: 'AI-powered app builder',
      website_url: 'https://lovable.dev',
      category: 'general'
    },
    {
      name: 'v0',
      display_name: 'v0',
      organization: 'Vercel',
      logo_url: '/logos/v0.svg',
      description: 'AI-powered UI generation',
      website_url: 'https://v0.dev',
      category: 'general'
    },
    {
      name: 'cursor',
      display_name: 'Cursor',
      organization: 'Cursor',
      logo_url: '/logos/cursor.svg',
      description: 'AI-first code editor',
      website_url: 'https://cursor.sh',
      category: 'general'
    },
    {
      name: 'claude-artifacts',
      display_name: 'Claude Artifacts',
      organization: 'Anthropic',
      logo_url: '/logos/claude.svg',
      description: 'Interactive code generation with Claude',
      website_url: 'https://claude.ai',
      category: 'general'
    },
    {
      name: 'figma',
      display_name: 'Figma',
      organization: 'Figma',
      logo_url: '/logos/figma.svg',
      description: 'Collaborative design tool',
      website_url: 'https://figma.com',
      category: 'design'
    },
    {
      name: 'framer',
      display_name: 'Framer',
      organization: 'Framer',
      logo_url: '/logos/framer.svg',
      description: 'Design and ship websites',
      website_url: 'https://framer.com',
      category: 'design'
    },
    {
      name: 'webflow',
      display_name: 'Webflow',
      organization: 'Webflow',
      logo_url: '/logos/webflow.svg',
      description: 'Visual web development',
      website_url: 'https://webflow.com',
      category: 'design'
    }
  ]

  const { data: insertedModels, error: modelsError } = await supabase
    .from('models')
    .insert(models)
    .select()

  if (modelsError) {
    console.error('Error inserting models:', modelsError)
    throw modelsError
  }

  console.log(`Created ${insertedModels.length} models`)

  // Create ELO ratings for each model
  console.log('Creating ELO ratings...')
  const eloRatings = insertedModels.map(model => ({
    model_id: model.id,
    rating: 1200,
    games_played: 0,
    wins: 0,
    losses: 0,
    win_rate: 0,
    uncertainty: 350
  }))

  const { error: ratingsError } = await supabase
    .from('elo_ratings')
    .insert(eloRatings)

  if (ratingsError) {
    console.error('Error inserting ELO ratings:', ratingsError)
    throw ratingsError
  }

  console.log(`Created ${eloRatings.length} ELO ratings`)

  // Create sample battles (optional)
  console.log('Creating sample battles...')
  const sampleBattles = [
    {
      prompt: 'Create a landing page for a SaaS product that helps teams manage their projects',
      website_a_url: 'https://example.com/saas-landing-1',
      website_b_url: 'https://example.com/saas-landing-2',
      website_c_url: 'https://example.com/saas-landing-3',
      website_d_url: 'https://example.com/saas-landing-4',
      category: 'general'
    },
    {
      prompt: 'Build an e-commerce product page for selling premium headphones',
      website_a_url: 'https://example.com/ecommerce-1',
      website_b_url: 'https://example.com/ecommerce-2',
      category: 'general'
    }
  ]

  const { data: insertedBattles, error: battlesError } = await supabase
    .from('battles')
    .insert(sampleBattles)
    .select()

  if (battlesError) {
    console.error('Error inserting battles:', battlesError)
    throw battlesError
  }

  // Create battle_models relations for the first battle
  if (insertedBattles && insertedBattles.length > 0 && insertedModels.length >= 4) {
    const battle = insertedBattles[0]
    const battleModels = [
      { battle_id: battle.id, model_id: insertedModels[0].id, url_index: 'A' },
      { battle_id: battle.id, model_id: insertedModels[1].id, url_index: 'B' },
      { battle_id: battle.id, model_id: insertedModels[2].id, url_index: 'C' },
      { battle_id: battle.id, model_id: insertedModels[3].id, url_index: 'D' },
    ]

    const { error: battleModelsError } = await supabase
      .from('battle_models')
      .insert(battleModels)

    if (battleModelsError) {
      console.error('Error inserting battle models:', battleModelsError)
    }
  }

  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })