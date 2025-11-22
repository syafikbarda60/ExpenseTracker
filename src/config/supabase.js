import { createClient } from '@supabase/supabase-js';

// Ganti dengan URL dan Key dari Supabase Dashboard Anda
const SUPABASE_URL = 'https://hazvzlnfnbgmrqxmdakt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhenZ6bG5mbmJnbXJxeG1kYWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MTI4ODgsImV4cCI6MjA3OTM4ODg4OH0.JWaNu89Z0GeuCL7626tyW5pGxu1yNUs7Uh5BC6y2aPs';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);