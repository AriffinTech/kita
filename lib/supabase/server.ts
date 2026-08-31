import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseUrl = "https://vmsnijavigbdggiubyiq.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtc25pamF2aWdiZGdnaXVieWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgxNjU2OTksImV4cCI6MjEwMzc0MTY5OX0.oWVjhYFx6R2acm8Y_TlO_hmihhhPqWmAK8kcOVoQPwE";

export async function createClient() { const store = await cookies(); return createServerClient(supabaseUrl, supabaseAnonKey, { cookies: { getAll: () => store.getAll(), setAll: (items) => { try { items.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {} } } }); }
