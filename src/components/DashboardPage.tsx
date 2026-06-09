import React from "react";
import { UserSession, PythonCodeExample, TurtleSample, CommunitySubmission, PendingSubmission, CREATOR_RANKS, ProjectItem, BlogArticle } from "../types";
import { ErrorBoundary } from "./ErrorBoundary";
import { ProfileHeader } from "./dashboard/ProfileHeader";
import { ProgressionRoadmap } from "./dashboard/ProgressionRoadmap";
import { BookmarksWidget } from "./dashboard/BookmarksWidget";
import { CreationsWidget } from "./dashboard/CreationsWidget";
import { supabaseService } from "../services/supabaseService";

interface DashboardPageProps {
  currentUser: UserSession;
  allCodes: PythonCodeExample[];
  allTurtles: TurtleSample[];
  allProjects?: ProjectItem[];
  allBlogs?: BlogArticle[];
  communitySubmissions: CommunitySubmission[];
  pendingSubmissions?: PendingSubmission[];
  setActivePage: (p: string) => void;
  onDeletePythonCode?: (id: string) => Promise<void>;
  onUpdatePythonCode?: (id: string, updates: Partial<PythonCodeExample>) => Promise<void>;
}

export default function DashboardPage({
  currentUser,
  allCodes,
  allTurtles,
  allProjects = [],
  allBlogs = [],
  communitySubmissions,
  pendingSubmissions = [],
  setActivePage,
  onDeletePythonCode,
  onUpdatePythonCode
}: DashboardPageProps) {
  
  // Resolve bookmarks objects listings purely from currently authenticated session state (Supabase-backed)
  const bookmarkedCodes = allCodes.filter(c => currentUser.bookmarkedIds.includes(c.id));
  const bookmarkedTurtles = allTurtles.filter(t => currentUser.bookmarkedIds.includes(t.id)).map(t => ({
    ...t,
    category: t.category || "Turtle Design"
  }));
  const bookmarkedBlogs = allBlogs.filter(b => currentUser.bookmarkedIds.includes(b.id)).map(b => ({
    ...b,
    category: b.category || "Blog Post"
  }));
  const bookmarkedProjects = allProjects.filter(p => currentUser.bookmarkedIds.includes(p.id)).map(p => ({
    ...p,
    category: p.category || "Project Blueprint"
  }));
  const bookmarkedItems = [...bookmarkedCodes, ...bookmarkedTurtles, ...bookmarkedBlogs, ...bookmarkedProjects];

  // Filter user's individual uploads matching author = username
  const userUploads = communitySubmissions.filter(sub => sub.author.toLowerCase() === currentUser.username.toLowerCase());

  // Filter user's pending submissions
  const userPending = pendingSubmissions.filter(sub => sub.author.toLowerCase() === currentUser.username.toLowerCase());

  // Filter user's Supabase-persisted python codes (including drafts and published)
  const userCreatorCodes = allCodes.filter(c => c.author_id === currentUser.id);

  const totalUploadCount = userUploads.length + userPending.length + userCreatorCodes.length;

  // Determine user rank title based on accumulated XP
  const getUserRank = (xp: number) => {
    const reached = [...CREATOR_RANKS].reverse().find(r => xp >= r.xpThreshold);
    return reached ? `${reached.emoji} ${reached.badgeText}` : "🌱 Seed";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen">
      
      {/* 1. Welcoming Hero row stats card */}
      <ErrorBoundary name="Profile Welcoming Banner" size="small">
        <ProfileHeader 
          currentUser={currentUser}
          totalUploadCount={totalUploadCount}
          getUserRank={getUserRank}
          savedBookmarksCount={bookmarkedItems.length}
        />
      </ErrorBoundary>

      {/* Split section layouts: milestones & bookmarks on left, uploads or submissions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Roadmap milestones & progress checkmarks */}
        <div className="lg:col-span-6 space-y-6 text-left">
          <ErrorBoundary name="Creator Progression Milestones" size="medium">
            <ProgressionRoadmap currentUser={currentUser} />
          </ErrorBoundary>
        </div>

        {/* RIGHT COLUMN: Bookmarks list & dynamic Upload list */}
        <div className="lg:col-span-6 space-y-8 text-left">
          
          {/* SECTION A: Saved codes bookmarks */}
          <ErrorBoundary name="Bookmarks library tracker widget" size="small">
            <BookmarksWidget 
              bookmarkedCodes={bookmarkedItems}
              setActivePage={setActivePage}
            />
          </ErrorBoundary>

          {/* SECTION B: Your uploaded items */}
          <ErrorBoundary name="Creations upload monitoring widget" size="small">
            <CreationsWidget 
              totalUploadCount={totalUploadCount}
              userPending={userPending}
              userUploads={userUploads}
              userCreatorCodes={userCreatorCodes}
              setActivePage={setActivePage}
              onDeletePythonCode={onDeletePythonCode}
              onUpdatePythonCode={onUpdatePythonCode}
            />
          </ErrorBoundary>

        </div>

      </div>

    </div>
  );
}
