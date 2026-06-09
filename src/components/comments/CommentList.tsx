import React, { useState } from "react";
import { ListFilter, MessageSquare, Flame } from "lucide-react";
import { Comment, UserSession } from "../../types";
import { CommentCard } from "./CommentCard";
import { EmptyCommentState } from "./EmptyCommentState";

interface CommentListProps {
  comments: Comment[];
  currentUser: UserSession;
  onLike: (id: string) => void;
  onReport: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
  onPostReply: (commentId: string, content: string) => void;
  onUpdateModerationState: (id: string, state: "approved" | "pending" | "hidden" | "deleted") => void;
  onUpdateReplyModeration: (commentId: string, replyId: string, state: "approved" | "pending" | "hidden" | "deleted") => void;
  onFocusInput?: () => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  currentUser,
  onLike,
  onReport,
  onDelete,
  onDeleteReply,
  onPostReply,
  onUpdateModerationState,
  onUpdateReplyModeration,
  onFocusInput
}) => {
  const [filterCategory, setFilterCategory] = useState<string>("All");

  const categories = ["All", "Appreciation", "Question", "Idea", "Bug"];

  const filteredComments = comments.filter((c) => {
    if (filterCategory === "All") return true;
    return c.category === filterCategory;
  });

  return (
    <div className="space-y-4" id="comment-list-wrapper">
      {/* Quick stats and Filters row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 select-none">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-bold text-slate-800 font-display">
            Discussion ({comments.length})
          </h3>
          {comments.some(c => c.likes > 4) && (
            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded-md border border-amber-100 animate-pulse">
              <Flame className="w-2.5 h-2.5 fill-current" />
              <span>Hot Thread</span>
            </span>
          )}
        </div>

        {comments.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto min-w-0 py-0.5 no-scrollbar">
            <ListFilter className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
            <div className="flex gap-1">
              {categories.map((cat) => {
                const isSelected = filterCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`text-[9.5px] font-bold px-2.0 py-1 rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? "bg-slate-900 border-slate-900 text-white shadow-2xs font-extrabold"
                        : "bg-white border-slate-150 text-slate-505 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Render matching elements list */}
      {filteredComments.length === 0 ? (
        <EmptyCommentState onFocusInput={filterCategory === "All" ? onFocusInput : undefined} />
      ) : (
        <div className="space-y-3" id="comments-items-grid">
          {filteredComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              currentUser={currentUser}
              onLike={onLike}
              onReport={onReport}
              onDelete={onDelete}
              onDeleteReply={onDeleteReply}
              onPostReply={onPostReply}
              onUpdateModerationState={onUpdateModerationState}
              onUpdateReplyModeration={onUpdateReplyModeration}
            />
          ))}
        </div>
      )}
    </div>
  );
};
