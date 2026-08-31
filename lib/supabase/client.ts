import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = "https://vmsnijavigbdggiubyiq.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtc25pamF2aWdiZGdnaXVieWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgxNjU2OTksImV4cCI6MjEwMzc0MTY5OX0.oWVjhYFx6R2acm8Y_TlO_hmihhhPqWmAK8kcOVoQPwE";

export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey);
