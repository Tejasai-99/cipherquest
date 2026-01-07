import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://mackumsxfedildqsjoye.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hY2t1bXN4ZmVkaWxkcXNqb3llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3NjM4MzcsImV4cCI6MjA4MzMzOTgzN30.oS34qP4pe5YoM0vsUSadDKQhl_DBZBpyc58cnp-RmjA'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
