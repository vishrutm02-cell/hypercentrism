import { createClient } from '@supabase/supabase-js'

// These will be found in your Supabase Project Settings > API
const supabaseUrl = 'https://vjowkzusmjiucdaqgxaz.supabase.co'
const supabaseAnonKey = 'sb_publishable_vmJHn2rWLwi4cCMWvgHSJA_FrI_7U7t'

// Safety check: only initialize if keys are provided
const isConfigured = supabaseUrl !== 'YOUR_SUPABASE_URL' && supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY'

export const supabase = isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : { 
      from: () => ({ 
        upsert: async () => ({ error: 'Supabase not configured' }),
        select: async () => ({ data: null, error: 'Supabase not configured' })
      }) 
    }
