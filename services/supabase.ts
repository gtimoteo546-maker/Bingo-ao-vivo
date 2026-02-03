
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ounietsofmmcrdfkpxjr.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91bmlldHNvZm1tY3JkZmtweGpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMzI0NTIsImV4cCI6MjA4NTcwODQ1Mn0.wolpulaSKu7e7wrPpNMjBlSxbqQE_nvtwlbueFXqYzs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
