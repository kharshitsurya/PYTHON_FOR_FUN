import React, { useState } from "react";
import { Heart, Reply, ShieldCheck, CornerDownRight, Trash2, ShieldAlert } from "lucide-react";
import { Comment, CommentReply, UserSession } from "../../types";
import { ModerationActions } from "./ModerationActions";
import { CommentInput } from "./CommentInput";
import { isOwner, canModerate, canDelete, isAdmin } from "../../utils/permissions";

interface CommentCardProps {
  comment: Comment;
  currentUser: UserSession;
  onLike: (id: string) => void;
  onReport: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
  onPostReply: (commentId: string, content: string) => void;
  onUpdateModerationState: (id: string, state: "approved" | "pending" | "hidden" | "deleted") => void;
  onUpdateReplyModeration: (commentId: string, replyId: string, state: "approved" | "pending" | "hidden" | "deleted") => void;
}

export const CommentCard: React.FC<CommentCardProps> = ({
  comment,
  currentUser,
  onLike,
  onReport,
  onDelete,
  onDeleteReply,
  onPostReply,
  onUpdateModerationState,
  onUpdateReplyModeration
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const isViewerAdmin = canModerate(currentUser);
  const isAuthor = isOwner(comment, currentUser);
  const hasLiked = comment.likedBy?.includes(currentUser.username) || false;
  const hasReported = comment.reports?.includes(currentUser.username) || false;

  const getCategoryTheme = (category?: string) => {
    switch (category) {
      case "Idea":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Question":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Bug":
        return "bg-slate-50 text-slate-705 border-slate-200/60";
      default:
        return "bg-rose-50 text-rose-700 border-rose-100";
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-emerald-500 text-white",
      "bg-teal text-white",
      "bg-indigo-500 text-white",
      "bg-sky-500 text-white",
      "bg-rose-500 text-white",
      "bg-purple-500 text-white",
    ];
    let sum = 0;
    for (let i = 0; i < name.length; i++) {
      sum += name.charCodeAt(i);
    }
    return colors[sum % colors.length];
  };

  return (
    <div 
      className={`border rounded-2xl p-4 transition-all duration-250 select-text ${
        comment.moderationState === "hidden"
          ? "bg-amber-50/40 border-amber-200/50 opacity-90"
          : comment.moderationState === "deleted"
          ? "bg-rose-50/40 border-rose-250/30 opacity-80"
          : comment.isFlagged
          ? "bg-orange-50/30 border-orange-200/60"
          : "bg-white border-slate-200/80 hover:border-slate-300"
      }`}
      id={`comment-card-${comment.id}`}
    >
      <div className="flex items-start gap-3">
        {/* User avatar circle */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold uppercase select-none shrink-0 shadow-intern ${getAvatarColor(comment.author)}`}>
          {comment.author.substring(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 space-y-1.5 min-w-0">
          {/* Commenter top Meta details */}
          <div className="flex flex-wrap items-center justify-between gap-2 select-none">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 font-display truncate">
                {comment.author}
              </span>
              {comment.author === "instructor-bot" && (
                <span className="bg-slate-900 text-white text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-sm shrink-0 flex items-center gap-0.5 scale-90">
                  <ShieldCheck className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                  <span>staff</span>
                </span>
              )}
              {comment.category && (
                <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border text-center shrink-0 ${getCategoryTheme(comment.category)}`}>
                  {comment.category}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px]">
              <span>{comment.date}</span>
              {comment.moderationState && comment.moderationState !== "approved" && (
                <span className="flex items-center gap-0.5 bg-rose-50 text-rose-600 border border-rose-100 px-1 py-0.2 rounded-xs uppercase tracking-wider text-[8px] font-extrabold select-none">
                  <ShieldAlert className="w-2 rounded-full text-rose-500 fill-rose-500" />
                  {comment.moderationState}
                </span>
              )}
            </div>
          </div>

          {/* Comment text body with markdown line-breaks */}
          <p className="text-xs text-slate-650 leading-relaxed break-words font-sans selection:bg-rose-100 whitespace-pre-wrap">
            {comment.content}
          </p>

          {/* Core Interactive User controls (Likes, Report, Admin ops, Reply trigger) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 select-none">
            <div className="flex items-center gap-3">
              {/* Like action trigger */}
              <button
                type="button"
                onClick={() => onLike(comment.id)}
                className={`text-[10px] font-semibold flex items-center gap-1.5 px-2 py-1 rounded-xl transition cursor-pointer shrink-0 ${
                  hasLiked 
                    ? "text-rose-500 bg-rose-50 border border-rose-100" 
                    : "text-slate-400 hover:text-rose-500 hover:bg-rose-50/40 border border-transparent"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-rose-500 stroke-rose-500" : "stroke-[1.75]"}`} />
                <span>{comment.likes || 0}</span>
              </button>

              {/* Reply trigger button */}
              {currentUser.isLoggedIn && comment.moderationState === "approved" && (
                <button
                  type="button"
                  onClick={() => setShowReplyForm(!showReplyForm)}
                  className="text-xs text-slate-400 hover:text-teal hover:bg-slate-50 transition flex items-center gap-1 px-2 py-1 rounded-xl cursor-pointer font-semibold shrink-0"
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              )}

              {/* Hard delete for author bypass */}
              {!isViewerAdmin && isAuthor && (
                <button
                  type="button"
                  onClick={() => onDelete(comment.id)}
                  className="text-xs text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition flex items-center gap-1 px-2 py-1 cursor-pointer font-semibold shrink-0"
                  title="Remove your own comment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>

            {/* Guest/Community flagging OR Admin structural actions controls */}
            <div className="flex items-center gap-2">
              <ModerationActions
                commentId={comment.id}
                moderationState={comment.moderationState || "approved"}
                isViewerAdmin={isViewerAdmin}
                isFlagged={comment.isFlagged}
                reportsCount={comment.reports?.length || 0}
                onUpdateState={(state) => onUpdateModerationState(comment.id, state)}
                onReport={() => onReport(comment.id)}
                hasReported={hasReported}
              />
            </div>
          </div>

          {/* Chained Nested Thread replies (Threaded style hierarchy) */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 border-l-2 border-slate-100 pl-3.5 space-y-3">
              {comment.replies.map((reply) => {
                const isReplyAdmin = isViewerAdmin;
                const isReplyAuthor = isOwner(reply, currentUser);
                const currentRelayState = reply.moderationState || "approved";

                return (
                  <div 
                    key={reply.id} 
                    className={`flex items-start gap-2.5 p-2 rounded-xl transition-all ${
                      currentRelayState === "hidden"
                        ? "bg-amber-50/20 opacity-80"
                        : currentRelayState === "deleted"
                        ? "bg-rose-50/20 opacity-70"
                        : "hover:bg-slate-50/50"
                    }`}
                    id={`reply-item-${reply.id}`}
                  >
                    <CornerDownRight className="w-3.5 h-3.5 text-slate-350 shrink-0 select-none mt-1" />
                    
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold uppercase select-none shrink-0 shadow-intern ${getAvatarColor(reply.author)}`}>
                      {reply.author.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 select-none">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-700 font-display truncate">
                            {reply.author}
                          </span>
                          {reply.author === "instructor-bot" && (
                            <span className="bg-slate-900 text-white text-[7px] font-black uppercase tracking-wider px-1 py-0.2 rounded-xs shrink-0 scale-90">
                              staff
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-1 text-slate-400 font-mono text-[9px]">
                          <span>{reply.date}</span>
                          {currentRelayState !== "approved" && (
                            <span className="text-[7px] font-extrabold uppercase bg-rose-50 text-rose-505 border border-rose-100/50 px-1 py-0.2 rounded-xs">
                              {currentRelayState}
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-650 leading-relaxed font-sans select-text break-words">
                        {reply.content}
                      </p>

                      {/* Reply specific moderation actions bar */}
                      <div className="flex items-center justify-between gap-2 pt-1 select-none">
                        <div>
                          {/* Author can hard delete reply */}
                          {!isReplyAdmin && isReplyAuthor && (
                            <button
                              type="button"
                              onClick={() => onDeleteReply(comment.id, reply.id)}
                              className="text-[10px] text-slate-400 hover:text-rose-500 transition font-semibold cursor-pointer flex items-center gap-0.5"
                              title="Delete reply"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <ModerationActions
                          commentId={comment.id}
                          replyId={reply.id}
                          moderationState={currentRelayState}
                          isViewerAdmin={isReplyAdmin}
                          onUpdateState={(state) => onUpdateReplyModeration(comment.id, reply.id, state)}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Nested Chained Reply Input Drawer Form */}
          {showReplyForm && (
            <div className="mt-3 block animate-fadeIn" id={`reply-form-container-${comment.id}`}>
              <CommentInput
                currentUser={currentUser}
                isReply
                placeholder={`Replying to ${comment.author}'s comment...`}
                onPostComment={(content) => {
                  onPostReply(comment.id, content);
                  setShowReplyForm(false);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
