import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

function stringToUUID(id: string): string {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(id)) {
    return id;
  }
  
  let hash1 = 0;
  let hash2 = 0;
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i);
    hash1 = (hash1 * 31 + char) | 0;
    hash2 = (hash2 * 17 + char) | 0;
    hash1 = Math.abs(hash1);
    hash2 = Math.abs(hash2);
  }
  
  const hex1 = hash1.toString(16).padStart(8, "0");
  const hex2 = hash2.toString(16).padStart(8, "0");
  const hex3 = (hash1 ^ hash2).toString(16).padStart(8, "0");
  const hex4 = (hash1 + hash2).toString(16).padStart(8, "0");
  
  const fullHex = (hex1 + hex2 + hex3 + hex4).substring(0, 32);
  
  return [
    fullHex.substring(0, 8),
    fullHex.substring(8, 12),
    fullHex.substring(12, 16),
    fullHex.substring(16, 20),
    fullHex.substring(20, 32)
  ].join("-");
}

async function run() {
  if (!url || !key) {
    console.error("Missing Supabase credentials in env.");
    return;
  }
  const supabase = createClient(url, key);
  
  try {
    const email = `test_bk_${Date.now()}@example.com`;
    const password = "password123";
    
    console.log("Signing up temporary test user:", email);
    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
    });
    
    if (signUpErr) {
      console.warn("Sign up warning/error:", signUpErr);
    }
    
    const user = signUpData?.user;
    if (!user) {
      console.error("Failed to acquire user session.");
      return;
    }
    
    const uniqueUsername = `user_${Math.floor(Math.random() * 1000000)}`;
    console.log("Creating active profile with username:", uniqueUsername);
    const { error: profileErr } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        username: uniqueUsername,
        full_name: "Test User",
        role: "student",
        xp: 0
      });
      
    if (profileErr) {
      console.error("Failed to create profile:", profileErr);
      return;
    }
    console.log("Profile created successfully!");
    
    const testUUID = stringToUUID("py-fizzbuzz");
    console.log("Creating placeholder blog with ID:", testUUID);
    
    const { error: blogErr } = await supabase
      .from("blogs")
      .insert({
        id: testUUID,
        author_id: user.id,
        title: "Bookmark Placeholder",
        slug: `bk-${testUUID}`,
        summary: `Bookmark for py-fizzbuzz`,
        content: {},
        category: "educational",
        status: "published",
        visibility: "public"
      });
      
    if (blogErr) {
      console.error("Failed to create blog placeholder:", blogErr);
      return;
    }
    console.log("Blog placeholder created successfully!");
    
    console.log("Inserting bookmark...");
    const { data, error } = await supabase
      .from("bookmarks")
      .insert({
        user_id: user.id,
        content_id: "py-fizzbuzz",
        content_type: "python_code"
      });
      
    console.log("Insertion Result (New Schema style):", { data, error });
    if (error && error.code === "42703") {
      console.log("Adding fallback bookmark insertion for older database schema...");
      const { data: fallbackData, error: fallbackError } = await supabase
        .from("bookmarks")
        .insert({ user_id: user.id, blog_id: testUUID });
      console.log("Insertion Result (Fallback style):", { fallbackData, fallbackError });
    }
    
  } catch (err) {
    console.error("Catastrophic test error:", err);
  }
}

run();
