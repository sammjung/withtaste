import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env' })

async function testConnection() {
  console.log('Testing Supabase connection...')
  console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log('Anon Key (first 20 chars):', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...')
  
  try {
    // Test with anon key
    const anonClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    
    const { data: anonTest, error: anonError } = await anonClient
      .from('models')
      .select('count')
      .limit(1)
    
    if (anonError) {
      console.error('❌ Anon key test failed:', anonError.message)
    } else {
      console.log('✅ Anon key test passed')
    }
    
    // Test with service role key
    const serviceClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    
    const { data: serviceTest, error: serviceError } = await serviceClient
      .from('models')
      .select('count')
      .limit(1)
    
    if (serviceError) {
      console.error('❌ Service role key test failed:', serviceError.message)
    } else {
      console.log('✅ Service role key test passed')
    }
    
  } catch (error) {
    console.error('Error:', error)
  }
}

testConnection()