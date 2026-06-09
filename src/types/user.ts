export type UserRole = "student" | "mentor" | "admin";

export interface CreatorProfile {
  username: string;
  role: UserRole;
  xp: number;
  rankTitle: string;
  totalCreations: number;
  joinedAt: string;
  bio?: string;
  avatarUrl?: string;
}

export interface UserSession {
  id?: string;
  username: string;
  email: string;
  isLoggedIn: boolean;
  xp: number;
  unlockedRoadmap: string[];
  bookmarkedIds: string[];
  isAdmin?: boolean;
  role?: UserRole;
  isOnboarded?: boolean;
  profileLoading?: boolean;
  profileMissing?: boolean;
}

export interface CreatorRank {
  title: string;
  emoji: string;
  xpThreshold: number;
  description: string;
  badgeBg: string;
  badgeText: string;
  topic?: string;
  accent?: string;
}

export const CREATOR_RANKS: CreatorRank[] = [
  {
    title: "Code Seed",
    emoji: "🌱",
    xpThreshold: 0,
    description: "Master variables and fundamental logic foundations.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Seed",
    topic: "Core Logic",
    accent: "#94A3B8"
  },
  {
    title: "Syntax Explorer",
    emoji: "⚡",
    xpThreshold: 50,
    description: "Command loops, collections, and structured data flows.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Explorer",
    topic: "Control Flow",
    accent: "#F59E0B"
  },
  {
    title: "Logic Builder",
    emoji: "🧠",
    xpThreshold: 120,
    description: "Architect efficient functions and reusable code modules.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Builder",
    topic: "Modular Design",
    accent: "#3B82F6"
  },
  {
    title: "Procedural Artist",
    emoji: "🎨",
    xpThreshold: 250,
    description: "Synthesize math and code to create generative masterpieces.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Artist",
    topic: "Visual Computing",
    accent: "#F43F5E"
  },
  {
    title: "Sandbox Engineer",
    emoji: "🚀",
    xpThreshold: 500,
    description: "Execute standard Python scripts and manage secure sandboxed environments.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Engineer",
    topic: "Client Runtime",
    accent: "#6366F1"
  },
  {
    title: "Ecosystem Architect",
    emoji: "🏗️",
    xpThreshold: 1000,
    description: "Design integrated systems and complex turtle blueprints.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Architect",
    topic: "System Design",
    accent: "#8B5CF6"
  },
  {
    title: "Python Grandmaster",
    emoji: "👑",
    xpThreshold: 1800,
    description: "Pristine algorithmic efficiency and advanced standard procedures.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Grandmaster",
    topic: "Supreme Logic",
    accent: "#EC4899"
  },
  {
    title: "Mythic Creator",
    emoji: "🌌",
    xpThreshold: 2500,
    description: "Infinite mastery of the creative coding ecosystem.",
    badgeBg: "bg-slate-50 text-slate-600 border-slate-200",
    badgeText: "Mythic",
    topic: "Supreme Creator",
    accent: "#2DD4BF"
  }
];
