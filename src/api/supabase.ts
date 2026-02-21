import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://rrurgilvsolezmpoaviy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJydXJnaWx2c29sZXptcG9hdml5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MzYzMDIsImV4cCI6MjA4NzIxMjMwMn0.kppdclukJs18qgZDRLejC7UUYQ6eTSI2wI7-jyhUUI8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;
