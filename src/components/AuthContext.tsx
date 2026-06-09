import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { UserSession } from "../types/user";
import { supabase } from "../lib/supabase";
import { supabaseService } from "../services/supabaseService";

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Supabase structure definitions for seamless future drop-in
export interface SupabaseUserMock {
  id: string; // Future UUID
  email: string;
  created_at: string;
  user_metadata: {
    username: string;
    role: "student" | "mentor" | "admin";
    xp: number;
    unlockedRoadmap: string[];
    bookmarkedIds: string[];
  };
}

export interface SupabaseSessionMock {
  access_token: string;
  user: SupabaseUserMock;
}

export interface AuthContextType {
  user: SupabaseUserMock | null;
  session: SupabaseSessionMock | null;
  isLoading: boolean;
  profileLoading: boolean;
  currentUser: UserSession; // Maintain backward compatibility for current workflows
  isSupabaseConfigured: boolean;
  signIn: (email: string, password?: string) => Promise<void>;
  signUp: (email: string, username: string, role: "student" | "mentor" | "admin", password?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateXP: (amount: number) => Promise<void>;
  syncBookmarks: (bookmarkIds: string[]) => Promise<void>;
  syncRoadmap: (roadmapIds: string[]) => Promise<void>;
  onboardUser: (username: string, fullName?: string, avatarUrl?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  onUserChange?: (user: UserSession) => void;
}

export function AuthProvider({ children, onUserChange }: AuthProviderProps) {
  const [user, setUser] = useState<SupabaseUserMock | null>(null);
  const [session, setSession] = useState<SupabaseSessionMock | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [profileLoading, setProfileLoading] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Maintain profileRef synchronized to latest profile state
  const profileRef = useRef<any>(null);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  // Derive the backward-compatible legacy UserSession object representational state
  const currentUser: UserSession = user
    ? {
        id: user.id,
        username: profile ? profile.username : (user.user_metadata?.username || user.email.split("@")[0]),
        email: user.email,
        isLoggedIn: true,
        xp: profile ? (profile.xp || 0) : 0,
        unlockedRoadmap: user.user_metadata?.unlockedRoadmap || ["01", "02"],
        bookmarkedIds: bookmarkedIds,
        isAdmin: profile ? (profile.role === "admin") : false,
        role: profile ? profile.role : "student",
        isOnboarded: !!profile,
        profileLoading: profileLoading && !profile,
        profileMissing: !profileLoading && !profile,
      }
    : {
        username: "Guest",
        email: "guest@pythonforfun.org",
        isLoggedIn: false,
        xp: 0,
        unlockedRoadmap: ["01"],
        bookmarkedIds: [],
        isAdmin: false,
        role: "student",
        isOnboarded: false,
        profileLoading: false,
        profileMissing: false,
      };

  // Synchronize legacy session-aware events
  useEffect(() => {
    if (onUserChange) {
      onUserChange(currentUser);
    }
  }, [user, profile, bookmarkedIds]);

  // Helper function to load user bookmarks from Supabase
  const loadBookmarks = async (userId: string) => {
    if (!isSupabaseConfigured) return;
    try {
      const ids = await supabaseService.getUserBookmarks(userId);
      setBookmarkedIds(ids);
    } catch (e) {
      console.error("Failed to load user bookmarks from Supabase:", e);
    }
  };

  // Load persistence and real-time auth state listeners
  useEffect(() => {
    if (isSupabaseConfigured) {
      setIsLoading(true);
      setProfileLoading(true);
      // Fetch initial session
      supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
        if (currentSession && (!currentSession.user || !currentSession.user.email || currentSession.user.email_confirmed_at)) {
          setSession(currentSession as any);
          setUser(currentSession.user as any);
          try {
            const { data: prof, error } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", currentSession.user.id)
              .maybeSingle();
            if (!error && prof) {
              setProfile(prof);
              await loadBookmarks(currentSession.user.id);
            } else {
              setProfile(null);
              setBookmarkedIds([]);
            }
          } catch (e) {
            console.error("Profile check failed:", e);
            setProfile(null);
            setBookmarkedIds([]);
          }
        } else {
          setSession(null);
          setUser(null);
          setProfile(null);
          setBookmarkedIds([]);
        }
        setProfileLoading(false);
        setIsLoading(false);
      }).catch(err => {
        console.error("Error fetching initial Supabase session:", err);
        setProfileLoading(false);
        setIsLoading(false);
      });

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
        const isLightweight = event === "USER_UPDATED" || event === "TOKEN_REFRESHED";
        
        setIsLoading(true);
        if (!isLightweight) {
          setProfileLoading(true);
        }
        
        if (currentSession && (!currentSession.user || !currentSession.user.email || currentSession.user.email_confirmed_at)) {
          setSession(currentSession as any);
          setUser(currentSession.user as any);
          
          try {
            if (isLightweight && profileRef.current) {
              // For lightweight events, the profile doesn't change, so we keep the current one.
              // Bookmarks have already been updated in state optimistically or synchronously,
              // but we can load them to ensure they stay synced without flipping flags.
              await loadBookmarks(currentSession.user.id);
            } else {
              const { data: prof, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", currentSession.user.id)
                .maybeSingle();
              if (!error && prof) {
                setProfile(prof);
                await loadBookmarks(currentSession.user.id);
              } else {
                setProfile(null);
                setBookmarkedIds([]);
              }
            }
          } catch (e) {
            console.error("Profile check failed on auth changes:", e);
            if (!isLightweight) {
              setProfile(null);
              setBookmarkedIds([]);
            }
          }
        } else {
          setSession(null);
          setUser(null);
          setProfile(null);
          setBookmarkedIds([]);
        }
        setProfileLoading(false);
        setIsLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Local mockup mode for local previews
      const fetchLocalSession = async () => {
        setIsLoading(true);
        setProfileLoading(true);
        try {
          const storedUser = localStorage.getItem("pff_user_session");
          if (storedUser) {
            const legacyUser = JSON.parse(storedUser) as UserSession;
            if (legacyUser && legacyUser.isLoggedIn) {
              const mockUser: SupabaseUserMock = {
                id: `user-raw-uuid-${legacyUser.username}`,
                email: legacyUser.email,
                created_at: new Date().toISOString(),
                user_metadata: {
                  username: legacyUser.username,
                  role: legacyUser.role || (legacyUser.isAdmin ? "admin" : "student"),
                  xp: legacyUser.xp,
                  unlockedRoadmap: legacyUser.unlockedRoadmap || ["01"],
                  bookmarkedIds: legacyUser.bookmarkedIds || [],
                },
              };
              setUser(mockUser);
              setSession({
                access_token: `mock-supabase-jwt-${legacyUser.username}`,
                user: mockUser,
              });
              setBookmarkedIds(legacyUser.bookmarkedIds || []);

              // Check mock profiles
              const mockProfiles = JSON.parse(localStorage.getItem("pff_mock_profiles") || "[]");
              const userProfile = mockProfiles.find((p: any) => p.id === mockUser.id);
              if (userProfile) {
                setProfile(userProfile);
              } else {
                setProfile(null);
              }
            }
          }
        } catch (err) {
          console.error("Failed to restore future-ready local session:", err);
          setProfile(null);
        } finally {
          setProfileLoading(false);
          setIsLoading(false);
        }
      };
      fetchLocalSession();
    }
  }, []);

  const signIn = async (email: string, password?: string) => {
    if (!password || password.trim() === "") {
      throw new Error("Password is required to authorize the session.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters in length.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("A valid email address is required.");
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data.session && data.user) {
        if (data.user.email && !data.user.email_confirmed_at) {
          // Unverified user. Sign out immediately and deny session login.
          await supabase.auth.signOut();
          throw new Error("Email address not verified. Please verify your email before signing in.");
        }
        setSession(data.session as any);
        setUser(data.user as any);

        const { data: prof, error: profError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();
        if (!profError && prof) {
          setProfile(prof);
          await loadBookmarks(data.user.id);
        } else {
          setProfile(null);
          setBookmarkedIds([]);
        }
      }
    } else {
      // Offline local login
      const mockUsers: any[] = JSON.parse(localStorage.getItem("pff_mock_registered_users") || "[]");
      const registeredUser = mockUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

      let usernameToUse = email.split("@")[0];
      let roleToUse: "student" | "mentor" | "admin" = email.includes("admin") ? "admin" : email.includes("mentor") ? "mentor" : "student";
      let xpToUse = 150;
      let unlockedRoadmapToUse = ["01", "02"];
      let bookmarkedIdsToUse: string[] = [];

      if (registeredUser) {
        if (registeredUser.password && registeredUser.password !== password) {
          throw new Error("Invalid password provided for this profile.");
        }
        if (!registeredUser.verified) {
          throw new Error("Email address not verified. Please verify your email before signing in.");
        }
        usernameToUse = registeredUser.username;
        roleToUse = registeredUser.role;
        xpToUse = registeredUser.xp;
        unlockedRoadmapToUse = registeredUser.unlockedRoadmap || ["01", "02"];
        bookmarkedIdsToUse = registeredUser.bookmarkedIds || [];
      }

      const mockUser: SupabaseUserMock = {
        id: `user-raw-uuid-${usernameToUse}`,
        email: email.toLowerCase(),
        created_at: new Date().toISOString(),
        user_metadata: {
          username: usernameToUse,
          role: roleToUse,
          xp: xpToUse,
          unlockedRoadmap: unlockedRoadmapToUse,
          bookmarkedIds: bookmarkedIdsToUse,
        },
      };

      setUser(mockUser);
      setSession({
        access_token: `mock-supabase-jwt-${usernameToUse}`,
        user: mockUser,
      });
      setBookmarkedIds(bookmarkedIdsToUse);

      // Check mock profiles
      const mockProfiles = JSON.parse(localStorage.getItem("pff_mock_profiles") || "[]");
      const userProfile = mockProfiles.find((p: any) => p.id === mockUser.id);
      if (userProfile) {
        setProfile(userProfile);
      } else {
        setProfile(null);
      }

      const legacySession: UserSession = {
        username: usernameToUse,
        email: email.toLowerCase(),
        isLoggedIn: true,
        xp: xpToUse,
        unlockedRoadmap: unlockedRoadmapToUse,
        bookmarkedIds: bookmarkedIdsToUse,
        isAdmin: roleToUse === "admin",
        role: roleToUse,
        isOnboarded: !!userProfile,
      };
      localStorage.setItem("pff_user_session", JSON.stringify(legacySession));
    }
  };

  const signUp = async (email: string, username: string, role: "student" | "mentor" | "admin", password?: string) => {
    if (!password || password.trim() === "") {
      throw new Error("Password is required to register new credentials.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters in length.");
    }
    if (!username || username.trim() === "") {
      throw new Error("Username is required and cannot be empty.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("A valid email address is required.");
    }

    if (isSupabaseConfigured) {
      // Hardened profile onboarding restricts passing role/xp in user metadata options to block privilege escalation
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          }
        }
      });
      if (error) throw error;
      // Do not call setSession or setUser. Email verification is pending!
    } else {
      // Offline local signup - simulate unverified signup
      const mockUsers: any[] = JSON.parse(localStorage.getItem("pff_mock_registered_users") || "[]");
      const existingUserIdx = mockUsers.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());

      const newMockUser = {
        email: email.toLowerCase(),
        username,
        role,
        password,
        verified: false, // Start unverified!
        xp: 0,
        unlockedRoadmap: ["01", "02"],
        bookmarkedIds: ["py-fizzbuzz"],
      };

      if (existingUserIdx >= 0) {
        mockUsers[existingUserIdx] = newMockUser;
      } else {
        mockUsers.push(newMockUser);
      }

      localStorage.setItem("pff_mock_registered_users", JSON.stringify(mockUsers));
      // Do NOT set active session/user, keeping unverified users unauthenticated.
    }
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      throw new Error(
        "Google OAuth requires Supabase to be configured! " +
        "Please provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables."
      );
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    setBookmarkedIds([]);
    localStorage.removeItem("pff_user_session");
  };

  const onboardUser = async (username: string, fullName?: string, avatarUrl?: string) => {
    if (!user) throw new Error("Must be authorized using valid credentials.");

    const cleanUsername = username.trim();
    if (cleanUsername.length < 3 || cleanUsername.length > 32) {
      throw new Error("Username must be between 3 and 32 characters.");
    }
    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
      throw new Error("Username can only contain letters, numbers, and underscores.");
    }

    if (isSupabaseConfigured) {
      // Uniqueness validation check
      const { data: exists, error: checkError } = await supabase
        .from("profiles")
        .select("username")
        .eq("username", cleanUsername)
        .maybeSingle();

      if (checkError && checkError.code !== "PGRST116") {
        throw new Error("Failed to verify username availability. " + checkError.message);
      }
      if (exists) {
        throw new Error("This creator username is already taken. Try another!");
      }

      // Manual profile row insertion
      const { error: insertError } = await supabase
        .from("profiles")
        .insert([
          {
            id: user.id,
            username: cleanUsername,
            full_name: fullName || user.user_metadata?.full_name || "",
            avatar_url: avatarUrl || user.user_metadata?.avatar_url || "",
            role: "student",
            xp: 0,
          }
        ]);

      if (insertError) throw insertError;

      // Fetch the updated profile record row
      const { data: newProf, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (fetchError) throw fetchError;
      setProfile(newProf);
    } else {
      // Offline local onboarding simulation
      const mockProfiles = JSON.parse(localStorage.getItem("pff_mock_profiles") || "[]");
      const exists = mockProfiles.find((p: any) => p.username.toLowerCase() === cleanUsername.toLowerCase());
      if (exists) {
        throw new Error("This creator username is already taken. Try another!");
      }

      const newProf = {
        id: user.id,
        username: cleanUsername,
        full_name: fullName || "",
        avatar_url: avatarUrl || "",
        role: "student" as const,
        xp: 0,
      };

      mockProfiles.push(newProf);
      localStorage.setItem("pff_mock_profiles", JSON.stringify(mockProfiles));
      setProfile(newProf);

      // Save user session in localStorage to keep restored states intact
      const legacySession: UserSession = {
        username: cleanUsername,
        email: user.email,
        isLoggedIn: true,
        xp: 0,
        unlockedRoadmap: ["01", "02"],
        bookmarkedIds: [],
        isAdmin: false,
        role: "student",
        isOnboarded: true,
      };
      localStorage.setItem("pff_user_session", JSON.stringify(legacySession));
    }
  };

  const updateXP = async (amount: number) => {
    if (!user) return;
    const currentXP = user.user_metadata.xp || 0;
    const nextXP = currentXP + amount;
    const nextRoadmap = [...(user.user_metadata.unlockedRoadmap || ["01"])];
    if (nextXP >= 150 && !nextRoadmap.includes("03")) {
      nextRoadmap.push("03");
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          xp: nextXP,
          unlockedRoadmap: nextRoadmap,
        }
      });
      if (error) throw error;
      if (data.user) {
        setUser(data.user as any);
      }
    } else {
      const updatedUser: SupabaseUserMock = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          xp: nextXP,
          unlockedRoadmap: nextRoadmap,
        },
      };

      setUser(updatedUser);
      setSession(session ? { ...session, user: updatedUser } : null);

      const legacySession: UserSession = {
        username: updatedUser.user_metadata.username,
        email: updatedUser.email,
        isLoggedIn: true,
        xp: nextXP,
        unlockedRoadmap: nextRoadmap,
        bookmarkedIds: updatedUser.user_metadata.bookmarkedIds,
        isAdmin: updatedUser.user_metadata.role === "admin",
        role: updatedUser.user_metadata.role,
      };
      localStorage.setItem("pff_user_session", JSON.stringify(legacySession));
    }
  };

  const syncBookmarks = async (bookmarkIds: string[]) => {
    if (!user) return;

    if (isSupabaseConfigured) {
      try {
        // Optimistically update local react state for instant visual feedback
        setBookmarkedIds(bookmarkIds);

        // Save bookmarks changes directly to the PostgreSQL database
        await supabaseService.syncBookmarks(user.id, bookmarkIds);

        // Update auth user metadata for backward compatibility fallback
        await supabase.auth.updateUser({
          data: {
            ...user.user_metadata,
            bookmarkedIds: bookmarkIds,
          }
        });
      } catch (e) {
        console.error("Failed to sync bookmarks in Supabase:", e);
      }
    } else {
      setBookmarkedIds(bookmarkIds);
      const updatedUser: SupabaseUserMock = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          bookmarkedIds: bookmarkIds,
        },
      };
      setUser(updatedUser);
      setSession(session ? { ...session, user: updatedUser } : null);

      const legacySession: UserSession = {
        username: updatedUser.user_metadata.username,
        email: updatedUser.email,
        isLoggedIn: true,
        xp: updatedUser.user_metadata.xp,
        unlockedRoadmap: updatedUser.user_metadata.unlockedRoadmap,
        bookmarkedIds: bookmarkIds,
        isAdmin: updatedUser.user_metadata.role === "admin",
        role: updatedUser.user_metadata.role,
        isOnboarded: !!profile,
      };
      localStorage.setItem("pff_user_session", JSON.stringify(legacySession));
    }
  };

  const syncRoadmap = async (roadmapIds: string[]) => {
    if (!user) return;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          unlockedRoadmap: roadmapIds,
        }
      });
      if (error) throw error;
      if (data.user) {
        setUser(data.user as any);
      }
    } else {
      const updatedUser: SupabaseUserMock = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          unlockedRoadmap: roadmapIds,
        },
      };
      setUser(updatedUser);
      setSession(session ? { ...session, user: updatedUser } : null);

      const legacySession: UserSession = {
        username: updatedUser.user_metadata.username,
        email: updatedUser.email,
        isLoggedIn: true,
        xp: updatedUser.user_metadata.xp,
        unlockedRoadmap: roadmapIds,
        bookmarkedIds: updatedUser.user_metadata.bookmarkedIds,
        isAdmin: updatedUser.user_metadata.role === "admin",
        role: updatedUser.user_metadata.role,
      };
      localStorage.setItem("pff_user_session", JSON.stringify(legacySession));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        profileLoading,
        currentUser,
        isSupabaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        updateXP,
        syncBookmarks,
        syncRoadmap,
        onboardUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
