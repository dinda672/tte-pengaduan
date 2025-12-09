import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rhectncgrmjelgpgksyj.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJoZWN0bmNncm1qZWxncGdrc3lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2MjMyMDMsImV4cCI6MjA3NzE5OTIwM30.sVXyRlTHT3PJ_nY4uNrF9m-LEdrPGlJIYzXdUHvf-mY'

export const supabase = createClient(supabaseUrl, supabaseKey)
