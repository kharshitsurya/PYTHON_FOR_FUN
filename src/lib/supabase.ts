import { createClient } from "@supabase/supabase-js";

// Fetch from Vite's import.meta.env only
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

// Lazy initialization of the Supabase client to prevent startup runtime crashes
let rawSupabase: any = null;

if (supabaseUrl && supabaseAnonKey) {
  rawSupabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    }
  });
}

/**
 * Centered, reusable Supabase client instance.
 * Wrapped in a Proxy handler to provide friendly, clear validation errors 
 * and avoid app-wide crashes on first module load if keys are not yet configured.
 */
export const supabase = new Proxy({} as any, {
  get(target, prop, receiver) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        "Supabase configuration is incomplete! " +
        "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables. " +
        "Please make sure these variables are defined in your settings or development .env file " +
        "so the application can connect to your Supabase instance securely."
      );
    }
    const val = Reflect.get(rawSupabase, prop, receiver);
    if (typeof val === "function") {
      return val.bind(rawSupabase);
    }
    return val;
  }
});

/**
 * Reusable database helper interfaces for future scaffolding.
 * Maps Python For Fun models to relational tables on Supabase.
 */
export interface SupabaseSchema {
  profiles: {
    id: string; // Foreign key referencing auth.users.id
    username: string;
    xp: number;
    role: "student" | "mentor" | "admin";
    avatar_url: string | null;
    unlocked_roadmap: string[];
    bookmarked_ids: string[];
    updated_at: string;
  };
  blogs: {
    id: string;
    title: string;
    summary: string;
    content: string;
    author: string;
    category: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    read_time: string;
    likes: number;
    moderation_state: "pending" | "approved" | "rejected";
    created_at: string;
  };
  comments: {
    id: string;
    blog_id: string;
    author: string;
    content: string;
    likes: number;
    reports: string[];
    moderation_state: "pending" | "approved" | "rejected";
    created_at: string;
    parent_id: string | null; // For replies structure
  };
  submissions: {
    id: string;
    title: string;
    description: string;
    code: string;
    author: string;
    likes: number;
    reports: string[];
    moderation_state: "pending" | "approved" | "rejected";
    created_at: string;
  };
}
