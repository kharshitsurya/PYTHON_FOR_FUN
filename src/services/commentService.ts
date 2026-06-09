import { Comment, CommentReply, ContentType } from "../types";

// Standard platform seed comments with default approved states
const SEED_COMMENTS: Comment[] = [
  {
    id: "seed-1",
    itemId: "code-1",
    itemType: "python",
    author: "Logan G.",
    content: "Excellent complexity analysis here. The while loop handles boundary indices clearly.",
    date: "2 hours ago",
    category: "Appreciation",
    likes: 4,
    likedBy: [],
    moderationState: "approved",
    replies: [
      {
        id: "seed-reply-1",
        author: "instructor-bot",
        content: "Glad this visual debugger helped map state offsets, Logan!",
        date: "1 hour ago",
        moderationState: "approved"
      }
    ]
  },
  {
    id: "seed-2",
    itemId: "code-1",
    itemType: "python",
    author: "Sarah C.",
    content: "Would there be any floating overflow issue with mid calculation inside Python?",
    date: "1 day ago",
    category: "Question",
    likes: 2,
    likedBy: [],
    moderationState: "approved",
    replies: [
      {
        id: "seed-reply-2",
        author: "curator-py",
        content: "Python handles large integers automatically so overflow is safely prevented! Unlike C++ or Java where (low + high) // 2 might overflow, Python uses arbitrary-precision arithmetic.",
        date: "18 hours ago",
        moderationState: "approved"
      }
    ]
  },
  {
    id: "seed-3",
    itemId: "turtle-1",
    itemType: "turtle",
    author: "Emma S.",
    content: "Wow, modifying left(59) to left(61) yields an entirely different geometric flower!",
    date: "3 hours ago",
    category: "Idea",
    likes: 5,
    likedBy: [],
    moderationState: "approved"
  },
  {
    id: "seed-4",
    itemId: "proj-1",
    itemType: "project",
    author: "Sam J.",
    content: "I added extra items types into my local serialization code and nested dictionaries parsed them beautifully. Great workbook steps!",
    date: "5 hours ago",
    category: "Appreciation",
    likes: 3,
    likedBy: [],
    moderationState: "approved"
  }
];

const LOCAL_STORAGE_KEY = "pff_global_comments";

export const commentService = {
  /**
   * Loads all platform comments from persistent storage.
   * Integrates safety fallback seed vectors when empty.
   */
  getAllComments(): Comment[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_COMMENTS));
        return SEED_COMMENTS;
      }
      const parsed = JSON.parse(stored) as Comment[];
      // Guarantee valid sub-arrays on load and assign defaults for moderationState
      return parsed.map(c => ({
        ...c,
        likedBy: c.likedBy || [],
        replies: (c.replies || []).map(r => ({
          ...r,
          moderationState: r.moderationState || "approved"
        })),
        moderationState: c.moderationState || "approved",
        reports: c.reports || [],
        isFlagged: c.isFlagged || false
      }));
    } catch {
      return SEED_COMMENTS;
    }
  },

  /**
   * Filters and returns comments matching a specific resource, taking moderation role into account.
   */
  getCommentsForResource(
    itemId: string,
    itemType: ContentType,
    viewerUsername?: string,
    isViewerAdmin: boolean = false
  ): Comment[] {
    const list = this.getAllComments();
    const resourceComments = list.filter(c => c.itemId === itemId && c.itemType === itemType);

    // Apply strict filtering based on roles.
    // If the viewer is an admin, show all comments.
    // If the viewer is NOT an admin, only show comment if moderated approved,
    // or if the comment is pending/hidden/deleted but authored by the current viewer.
    return resourceComments.filter(c => {
      if (isViewerAdmin) return true;
      const mState = c.moderationState || "approved";
      if (mState === "approved") return true;
      if (viewerUsername && c.author === viewerUsername) return true;
      return false;
    }).map(c => {
      // Also filter replies similarly
      const replies = (c.replies || []).filter(r => {
        if (isViewerAdmin) return true;
        const rState = r.moderationState || "approved";
        if (rState === "approved") return true;
        if (viewerUsername && r.author === viewerUsername) return true;
        return false;
      });
      return { ...c, replies };
    });
  },

  /**
   * Saves comments back to localStorage with synchronizing events dispatch.
   */
  saveComments(comments: Comment[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(comments));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // Safe handle for browser sandboxes
    }
  },

  /**
   * Appends an parent level comment to a platform resource.
   */
  postComment(
    itemId: string,
    itemType: ContentType,
    author: string,
    content: string,
    category: string = "Appreciation"
  ): Comment[] {
    const all = this.getAllComments();
    const newComment: Comment = {
      id: `comm-${Date.now()}`,
      itemId,
      itemType,
      author,
      content: content.trim(),
      date: "Just now",
      category,
      likes: 0,
      likedBy: [],
      replies: [],
      moderationState: "approved", // auto approved by default, editable in admin pane
      reports: [],
      isFlagged: false
    };

    const updated = [newComment, ...all];
    this.saveComments(updated);
    return updated;
  },

  /**
   * Submits a response reply to an existing comment block.
   */
  postReply(commentId: string, author: string, content: string): Comment[] {
    const all = this.getAllComments();
    const newReply: CommentReply = {
      id: `reply-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      author,
      content: content.trim(),
      date: "Just now",
      moderationState: "approved"
    };

    const updated = all.map(c => {
      if (c.id === commentId) {
        return {
          ...c,
          replies: [...(c.replies || []), newReply]
        };
      }
      return c;
    });

    this.saveComments(updated);
    return updated;
  },

  /**
   * Toggles unique like registrations from individuals under individual comment lines.
   */
  toggleLike(commentId: string, username: string): Comment[] {
    const all = this.getAllComments();
    const updated = all.map(c => {
      if (c.id === commentId) {
        const likedBy = c.likedBy || [];
        const matchesUser = likedBy.includes(username);
        let updatedLikedBy: string[];
        let updatedLikes: number;

        if (matchesUser) {
          updatedLikedBy = likedBy.filter(u => u !== username);
          updatedLikes = Math.max(0, (c.likes || 1) - 1);
        } else {
          updatedLikedBy = [...likedBy, username];
          updatedLikes = (c.likes || 0) + 1;
        }

        return {
          ...c,
          likes: updatedLikes,
          likedBy: updatedLikedBy
        };
      }
      return c;
    });

    this.saveComments(updated);
    return updated;
  },

  /**
   * Reports a comment for moderation
   */
  reportComment(commentId: string, reporterUsername: string): Comment[] {
    const all = this.getAllComments();
    const updated = all.map(c => {
      if (c.id === commentId) {
        const reports = c.reports || [];
        if (!reports.includes(reporterUsername)) {
          const updatedReports = [...reports, reporterUsername];
          // Simple spam-flagging constraint: if reported 3 or more times, auto-flag it
          const isFlagged = updatedReports.length >= 3;
          return {
            ...c,
            reports: updatedReports,
            isFlagged: isFlagged || c.isFlagged
          };
        }
      }
      return c;
    });
    this.saveComments(updated);
    return updated;
  },

  /**
   * Admin-level comment moderation updating
   */
  updateCommentModeration(
    commentId: string,
    state: "approved" | "pending" | "hidden" | "deleted"
  ): Comment[] {
    const all = this.getAllComments();
    const updated = all.map(c => {
      if (c.id === commentId) {
        return {
          ...c,
          moderationState: state
        };
      }
      return c;
    });
    this.saveComments(updated);
    return updated;
  },

  /**
   * Admin-level reply moderation updating
   */
  updateReplyModeration(
    commentId: string,
    replyId: string,
    state: "approved" | "pending" | "hidden" | "deleted"
  ): Comment[] {
    const all = this.getAllComments();
    const updated = all.map(c => {
      if (c.id === commentId) {
        const updatedReplies = (c.replies || []).map(r => {
          if (r.id === replyId) {
            return {
              ...r,
              moderationState: state
            };
          }
          return r;
        });
        return {
          ...c,
          replies: updatedReplies
        };
      }
      return c;
    });
    this.saveComments(updated);
    return updated;
  },

  /**
   * Removes comment node completely by ID (Hard delete)
   */
  deleteComment(commentId: string): Comment[] {
    const all = this.getAllComments();
    const filtered = all.filter(c => c.id !== commentId);
    this.saveComments(filtered);
    return filtered;
  },

  /**
   * Removes a nested reply from a parent comment completely (Hard delete)
   */
  deleteReply(commentId: string, replyId: string): Comment[] {
    const all = this.getAllComments();
    const updated = all.map(c => {
      if (c.id === commentId) {
        return {
          ...c,
          replies: (c.replies || []).filter(r => r.id !== replyId)
        };
      }
      return c;
    });
    this.saveComments(updated);
    return updated;
  }
};
