import { createClient } from '@supabase/supabase-js'

// Supabase is wired ONLY when env vars are present.
// Without them the app runs in demo mode using src/lib/store.js (localStorage).
const url = import.meta.env?.VITE_SUPABASE_URL
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY
export const SUPABASE_CONFIGURED = Boolean(url && anonKey && !url.includes('your-project'))
export const supabase = SUPABASE_CONFIGURED ? createClient(url, anonKey) : null
export default supabase
