import { supabase } from "../lib/supabase";
import { UserSession, Comment, BlogArticle, PendingSubmission, PythonCodeExample } from "../types";

/**
 * supabaseService
 * Reusable, scalable service layer mapping Python for Fun platform components
 * to the official Supabase backend API integrations.
 */
export const supabaseService = {
  // ==========================================
  // 1. AUTHENTICATION & SESSION MANAGEMENT
  // ==========================================
  
  /**
   * Register a new user using Supabase auth.signUp.
   * Leverages public schema profiles triggers to sync username and roles.
   */
  async signUp(email: string, password?: string, username?: string, role: "student" | "mentor" | "admin" = "student") {
    if (!password || password.trim() === "") {
      throw new Error("Password is required to register new credentials.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters in length.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("A valid email address is required.");
    }
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password: password,
      options: {
        data: {
          username: username || email.split("@")[0],
          role: role,
          xp: 0,
          unlocked_roadmap: ["01"],
          bookmarked_ids: [],
        },
      },
    });

    if (error) throw error;
    return data;
  },

  /**
   * Log in an existing user with email/password credentials.
   */
  async signIn(email: string, password?: string) {
    if (!password || password.trim() === "") {
      throw new Error("Password is required to authorize the session.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("A valid email address is required to log in.");
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: password,
    });

    if (error) throw error;
    return data;
  },

  /**
   * Starts a secure popup or redirect interface for Google OAuth authentication.
   */
  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) throw error;
    return data;
  },

  /**
   * Destroys the active Supabase token and cleans local authentication cookies.
   */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Gets the active user session or null if unauthenticated.
   */
  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  },

  // ==========================================
  // 2. CREATOR PROFILES & TRAJECTORY STATS
  // ==========================================

  /**
   * Retrieve profile data matching an active identifier UUID.
   */
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error && error.code !== "PGRST116") throw error; // Safe handling if empty
    return data;
  },

  /**
   * Update the logged in profile metadata settings (e.g. usernames, avatars).
   */
  async updateProfile(userId: string, updates: { username?: string; avatar_url?: string; role?: string }) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) throw error;
    return data;
  },

  /**
   * Sync XP score and evaluate progression increments.
   */
  async updateXP(userId: string, xpAmount: number) {
    // Increment score securely using a RPC function or direct fetch-then-add
    const profile = await this.getProfile(userId);
    if (!profile) return;

    const currentXP = profile.xp || 0;
    const nextXP = currentXP + xpAmount;
    
    // Evaluate if next progression milestone should be added
    const currentRoadmap = profile.unlocked_roadmap || ["01"];
    const nextRoadmap = [...currentRoadmap];
    if (nextXP >= 150 && !nextRoadmap.includes("03")) {
      nextRoadmap.push("03");
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        xp: nextXP,
        unlocked_roadmap: nextRoadmap,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) throw error;
    return data;
  },

  /**
   * Safe deterministic string-to-UUID generator to map any arbitrary frontend
   * mock string identifier (like 'py-fizzbuzz') into a valid Postgres UUID format.
   */
  stringToUUID(id: string): string {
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
  },

  /**
   * Helper to derive the content type from a given item ID.
   */
  getContentTypeFromId(id: string): "python_code" | "turtle_art" | "blog" | "project" {
    if (id.startsWith("py-")) return "python_code";
    if (id.startsWith("t-")) return "turtle_art";
    if (id.startsWith("blog-") || id.startsWith("bk-blog-")) return "blog";
    if (id.startsWith("proj-")) return "project";
    return "python_code"; // default fallback
  },

  /**
   * Retrieve all bookmarks for an authenticated user from Supabase.
   * Leverages real RLS database queries with backward compatibility fallbacks.
   */
  async getUserBookmarks(userId: string): Promise<string[]> {
    // 1. Try querying the new schema format (content_id, content_type)
    const { data: newData, error: newError } = await supabase
      .from("bookmarks")
      .select("content_id, content_type")
      .eq("user_id", userId);

    if (!newError && newData) {
      return newData.map((b: any) => b.content_id);
    }

    // 2. Fallback to legacy single-type schema (blog_id, blogs (slug))
    const { data: legacyData, error: legacyError } = await supabase
      .from("bookmarks")
      .select(`
        blog_id,
        blogs (
          slug
        )
      `)
      .eq("user_id", userId);

    if (legacyError) throw legacyError;
    if (!legacyData) return [];

    return legacyData.map((b: any) => {
      const slug = b.blogs?.slug;
      if (slug && slug.startsWith("bk-")) {
        return slug.substring(3);
      }
      return b.blog_id;
    });
  },

  /**
   * Add a new bookmark for an item (supporting both multi-content and single-content fallbacks).
   */
  async addBookmark(userId: string, itemId: string): Promise<void> {
    const contentType = this.getContentTypeFromId(itemId);

    // 1. Try inserting with the new multi-content schema
    const { error: newErr } = await supabase
      .from("bookmarks")
      .insert([
        {
          user_id: userId,
          content_id: itemId,
          content_type: contentType
        }
      ]);

    // If it succeeds or reports unique violation (already bookmarked), we are done
    if (!newErr || newErr.code === "23505") {
      return;
    }

    // 2. Fallback: parent placeholder blog logic + legacy insert
    const uuid = this.stringToUUID(itemId);
    
    // Ensure we have a placeholder blog matching the uuid format
    const { data: existingBlog, error: checkError } = await supabase
      .from("blogs")
      .select("id")
      .eq("id", uuid)
      .maybeSingle();

    if (checkError && checkError.code !== "PGRST116") {
      throw checkError;
    }

    if (!existingBlog) {
      const { error: blogError } = await supabase
        .from("blogs")
        .insert([
          {
            id: uuid,
            author_id: userId,
            title: `Bookmark Placeholder: ${itemId}`,
            slug: `bk-${itemId}`,
            summary: `Bookmark placeholder for ${itemId}`,
            content: {},
            category: "educational",
            status: "published",
            visibility: "public"
          }
        ]);

      if (blogError) throw blogError;
    }

    // Old single-type schema lookup insert
    const { error: bkError } = await supabase
      .from("bookmarks")
      .insert([
        {
          user_id: userId,
          blog_id: uuid
        }
      ]);

    if (bkError && bkError.code !== "23505") {
      throw bkError;
    }
  },

  /**
   * Remove a user bookmark from PostgreSQL (handling both schema layouts).
   */
  async removeBookmark(userId: string, itemId: string): Promise<void> {
    // 1. Try deleting with new schema columns
    const { error: newErr } = await supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", userId)
      .eq("content_id", itemId);

    // If there is an undefined column error (schema not migrated yet)
    if (newErr && newErr.code === "42703") {
      const uuid = this.stringToUUID(itemId);
      const { error: legacyErr } = await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", userId)
        .eq("blog_id", uuid);
      if (legacyErr) throw legacyErr;
    } else {
      // For absolute fallback safety (e.g. mixed data or schemas), delete legacy representation too
      const uuid = this.stringToUUID(itemId);
      await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", userId)
        .eq("blog_id", uuid);
    }
  },

  /**
   * Synchronises complete list edits as structural bulk persistence (reusable).
   */
  async syncBookmarks(userId: string, bookmarkedIds: string[]) {
    const current = await this.getUserBookmarks(userId);
    const toAdd = bookmarkedIds.filter(id => !current.includes(id));
    const toRemove = current.filter(id => !bookmarkedIds.includes(id));

    for (const itemId of toAdd) {
      await this.addBookmark(userId, itemId);
    }
    for (const itemId of toRemove) {
      await this.removeBookmark(userId, itemId);
    }
  },

  // ==========================================
  // 3. BLOG POSTS PERSISTENCE
  // ==========================================

  /**
   * Fetch approved blog posts filtered by classification tags.
   */
  async getBlogs(filters?: { category?: string; difficulty?: string }) {
    let query = supabase
      .from("blogs")
      .select("*")
      .eq("moderation_state", "approved")
      .order("created_at", { ascending: false });

    if (filters?.category && filters.category !== "all") {
      query = query.eq("category", filters.category);
    }
    if (filters?.difficulty) {
      query = query.eq("difficulty", filters.difficulty);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Create a draft/submission blog post to await administrator greenlighting.
   */
  async createBlog(blog: Omit<BlogArticle, "id" | "publicationDate">) {
    const { data, error } = await supabase
      .from("blogs")
      .insert([
        {
          title: blog.title,
          summary: blog.excerpt,
          content: blog.content,
          author: blog.author,
          category: blog.category,
          difficulty: blog.difficulty,
          read_time: blog.readTime,
          likes: 0,
          moderation_state: "pending",
        }
      ])
      .select();

    if (error) throw error;
    return data;
  },

  // ==========================================
  // 3b. CREATOR PYTHON CODES PERSISTENCE
  // ==========================================

  /**
   * Fetch python codes from Supabase, including own drafts if creator matches,
   * otherwise only public/published codes.
   */
  async getPythonCodes(userId?: string): Promise<PythonCodeExample[]> {
    const { data, error } = await supabase
      .from("python_codes")
      .select(`
        *,
        profiles (
          username
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error retrieving python codes from Supabase:", error);
      return [];
    }

    if (!data) return [];

    // Map database fields to PythonCodeExample frontend representation
    return data.map((row: any) => ({
      id: row.id,
      title: row.title,
      description: row.description || "",
      code: row.code,
      difficulty: row.difficulty as any,
      tags: row.tags || [],
      author: row.profiles?.username || "student_creator",
      category: row.category || "General",
      likes: row.likes || 0,
      commentsCount: row.comments_count || 0,
      author_id: row.author_id,
      status: row.status,
      slug: row.slug,
      created_at: row.created_at,
      updated_at: row.updated_at,
      outputProofText: row.execution_output || ""
    }));
  },

  /**
   * Create a new Python code post in Supabase with authenticated ownership.
   */
  async createPythonCode(
    userId: string,
    code: Omit<PythonCodeExample, "id" | "likes" | "commentsCount"> & { status: "draft" | "pending_review" | "published" | "rejected" }
  ): Promise<PythonCodeExample> {
    const slug = `${code.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const { data, error } = await supabase
      .from("python_codes")
      .insert([
        {
          author_id: userId,
          title: code.title,
          slug: slug,
          description: code.description,
          code: code.code,
          difficulty: code.difficulty,
          tags: code.tags,
          category: code.category || "General",
          status: code.status || "draft",
          likes: 0,
          comments_count: 0,
          execution_output: code.outputProofText || ""
        }
      ])
      .select(`
        *,
        profiles (
          username
        )
      `)
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      description: data.description || "",
      code: data.code,
      difficulty: data.difficulty as any,
      tags: data.tags || [],
      author: data.profiles?.username || "student_creator",
      category: data.category || "General",
      likes: data.likes || 0,
      commentsCount: data.comments_count || 0,
      author_id: data.author_id,
      status: data.status,
      slug: data.slug,
      created_at: data.created_at,
      updated_at: data.updated_at,
      outputProofText: data.execution_output || ""
    };
  },

  /**
   * Update an existing Python code post.
   */
  async updatePythonCode(
    codeId: string,
    updates: Partial<PythonCodeExample>,
    userId: string
  ): Promise<PythonCodeExample> {
    const dbUpdates: any = {};
    if (updates.title !== undefined) {
      dbUpdates.title = updates.title;
      dbUpdates.slug = `${updates.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    }
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.code !== undefined) dbUpdates.code = updates.code;
    if (updates.difficulty !== undefined) dbUpdates.difficulty = updates.difficulty;
    if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.status !== undefined) {
      dbUpdates.status = updates.status;
    }
    if (updates.outputProofText !== undefined) dbUpdates.execution_output = updates.outputProofText;
    dbUpdates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("python_codes")
      .update(dbUpdates)
      .eq("id", codeId)
      .eq("author_id", userId) // Enforce ownership
      .select(`
        *,
        profiles (
          username
        )
      `)
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      description: data.description || "",
      code: data.code,
      difficulty: data.difficulty as any,
      tags: data.tags || [],
      author: data.profiles?.username || "student_creator",
      category: data.category || "General",
      likes: data.likes || 0,
      commentsCount: data.comments_count || 0,
      author_id: data.author_id,
      status: data.status,
      slug: data.slug,
      created_at: data.created_at,
      updated_at: data.updated_at,
      outputProofText: data.execution_output || ""
    };
  },

  /**
   * Admin-level status update (useful for moderation without ownership check).
   */
  async adminUpdatePythonCodeStatus(
    codeId: string,
    status: "published" | "rejected"
  ): Promise<void> {
    const { error } = await supabase
      .from("python_codes")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", codeId);
    if (error) throw error;
  },

  /**
   * Delete an existing Python code post.
   */
  async deletePythonCode(codeId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from("python_codes")
      .delete()
      .eq("id", codeId)
      .eq("author_id", userId); // Enforce ownership

    if (error) throw error;
  },

  // ==========================================
  // 4. COMMENTS SYSTEM
  // ==========================================

  /**
   * Load clean comments and threaded replies for visual debug logs.
   */
  async getCommentsForItem(itemId: string) {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("item_id", itemId)
      .eq("moderation_state", "approved")
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data;
  },

  /**
   * Appends an approved user comment inside designated activity logs.
   */
  async addComment(comment: Omit<Comment, "id" | "likes" | "replies">) {
    const { data, error } = await supabase
      .from("comments")
      .insert([
        {
          item_id: comment.itemId,
          item_type: comment.itemType,
          author: comment.author,
          content: comment.content,
          category: comment.category,
          likes: 0,
          liked_by: [],
          reports: [],
          moderation_state: "approved", // Auto-approved for standard users, or matching configuration
        }
      ])
      .select();

    if (error) throw error;
    return data;
  },

  // ==========================================
  // 5. MODERATION ACTIONS & LOGS
  // ==========================================

  /**
   * Fetch user uploads under moderation review queues.
   */
  async getPendingSubmissions() {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("moderation_state", "pending")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Decides status of flagged review queue items.
   */
  async moderateSubmission(submissionId: string, action: "approved" | "rejected") {
    const { data, error } = await supabase
      .from("submissions")
      .update({
        moderation_state: action,
        updated_at: new Date().toISOString(),
      })
      .eq("id", submissionId)
      .select();

    if (error) throw error;
    return data;
  },

  // ==========================================
  // 6. UPLOADS & MEDIA STORAGE
  // ==========================================

  /**
   * Handles storage buckets uploads (e.g. image previews, project assets).
   */
  async uploadFile(bucket: string, path: string, file: File) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) throw error;
    return data;
  },

  /**
   * Retrieves public CDN links for dynamic rendering elements.
   */
  getFileUrl(bucket: string, path: string) {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return data.publicUrl;
  }
};
