import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, ShieldCheck } from "lucide-react";

import { Comment, UserSession } from "../types";
import { commentService } from "../services";
import { CommentList } from "./comments/CommentList";
import { CommentInput } from "./comments/CommentInput";

interface ReviewCommentsSectionProps {
  itemId: string;
  itemType: "python" | "turtle" | "project" | "blog";
  currentUser: {
    username: string;
    isLoggedIn: boolean;
    xp: number;
    isAdmin?: boolean;
    role?: any;
    email?: string;
  };
  setActivePage: (page: string) => void;
  onCommentAdded?: () => void;
}

export default function ReviewCommentsSection({
  itemId,
  itemType,
  currentUser,
  setActivePage,
  onCommentAdded
}: ReviewCommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const discussionInputRef = useRef<HTMLDivElement | null>(null);

  // Parse safe UserSession object for our sub-components.
  const parsedUser: UserSession = {
    username: currentUser.username || "",
    email: currentUser.email || "",
    isLoggedIn: currentUser.isLoggedIn || false,
    xp: currentUser.xp || 0,
    unlockedRoadmap: [],
    bookmarkedIds: [],
    isAdmin: currentUser.isAdmin || currentUser.role === "admin" || false,
    role: currentUser.role
  };

  const loadData = () => {
    // Get live synced comments taking into account active user session and admin credentials
    const resourceComments = commentService.getCommentsForResource(
      itemId,
      itemType,
      parsedUser.username,
      parsedUser.isAdmin
    );
    setComments(resourceComments);
  };

  // Load and subscribe to updates
  useEffect(() => {
    loadData();

    // Listen to storage events to keep comment threads synced across multi-screen actions
    window.addEventListener("storage", loadData);
    return () => {
      window.removeEventListener("storage", loadData);
    };
  }, [itemId, itemType, currentUser.username, currentUser.role, currentUser.isAdmin]);

  const handlePostComment = (content: string, category: string) => {
    const updated = commentService.postComment(
      itemId,
      itemType,
      parsedUser.username,
      content,
      category
    );
    loadData();
    if (onCommentAdded) {
      onCommentAdded();
    }
  };

  const handlePostReply = (commentId: string, content: string) => {
    commentService.postReply(commentId, parsedUser.username, content);
    loadData();
  };

  const handleLike = (commentId: string) => {
    if (!parsedUser.isLoggedIn) return;
    commentService.toggleLike(commentId, parsedUser.username);
    loadData();
  };

  const handleReport = (commentId: string) => {
    if (!parsedUser.isLoggedIn) return;
    commentService.reportComment(commentId, parsedUser.username);
    loadData();
  };

  const handleDelete = (commentId: string) => {
    commentService.deleteComment(commentId);
    loadData();
  };

  const handleDeleteReply = (commentId: string, replyId: string) => {
    commentService.deleteReply(commentId, replyId);
    loadData();
  };

  const handleUpdateModerationState = (
    commentId: string,
    state: "approved" | "pending" | "hidden" | "deleted"
  ) => {
    commentService.updateCommentModeration(commentId, state);
    loadData();
  };

  const handleUpdateReplyModeration = (
    commentId: string,
    replyId: string,
    state: "approved" | "pending" | "hidden" | "deleted"
  ) => {
    commentService.updateReplyModeration(commentId, replyId, state);
    loadData();
  };

  const focusInput = () => {
    if (!parsedUser.isLoggedIn) {
      const pageRoute = itemType === "project" ? "projects" : (itemType === "blog" ? "blogs" : itemType);
      setActivePage(`login:${pageRoute}:${itemId}`);
      return;
    }
    const formElement = document.getElementById("comment-input-form") as HTMLFormElement | null;
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth", block: "center" });
      const txt = formElement.querySelector("textarea") as HTMLTextAreaElement | null;
      if (txt) txt.focus();
    }
  };

  return (
    <div className="space-y-6 pt-4 text-left" id={`comments-section-${itemId}`}>
      {/* Dynamic Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-150">
            <MessageSquare className="w-4 h-4 text-slate-650" />
          </div>
          <div>
            <h4 className="font-semibold text-xs text-slate-800 tracking-tight">
              Community Discussion
            </h4>
            <span className="text-[10px] text-slate-400 font-normal">
              {comments.length === 1 ? "1 thought" : `${comments.length} thoughts`} shared by student developers
            </span>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal bg-[#5F8F97]/5 border border-[#5F8F97]/10 px-2.5 py-0.5 rounded-full select-none flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          <span>Moderated Feed</span>
        </span>
      </div>

      {/* Main Comment Input Form */}
      <div ref={discussionInputRef}>
        <CommentInput
          currentUser={parsedUser}
          onPostComment={handlePostComment}
          onLogInRedirect={() => {
            const pageRoute = itemType === "project" ? "projects" : (itemType === "blog" ? "blogs" : itemType);
            setActivePage(`login:${pageRoute}:${itemId}`);
          }}
        />
      </div>

      {/* Structured list items */}
      <div className="pt-2">
        <CommentList
          comments={comments}
          currentUser={parsedUser}
          onLike={handleLike}
          onReport={handleReport}
          onDelete={handleDelete}
          onDeleteReply={handleDeleteReply}
          onPostReply={handlePostReply}
          onUpdateModerationState={handleUpdateModerationState}
          onUpdateReplyModeration={handleUpdateReplyModeration}
          onFocusInput={focusInput}
        />
      </div>
    </div>
  );
}
