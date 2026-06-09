import React from "react";
import { MessageSquarePlus } from "lucide-react";

interface EmptyCommentStateProps {
  onFocusInput?: () => void;
}

export const EmptyCommentState: React.FC<EmptyCommentStateProps> = ({ onFocusInput }) => {
  return (
    <div 
      className="flex flex-col items-center justify-center text-center py-10 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl select-none"
      id="empty-comments-state"
    >
      <div className="w-12 h-12 bg-white flex items-center justify-center rounded-full border border-slate-100 shadow-sm text-teal mb-4 animate-pulse">
        <MessageSquarePlus className="w-6 h-6 stroke-[1.5]" />
      </div>
      <h4 className="text-sm font-semibold text-slate-700 font-display">No comments yet</h4>
      <p className="text-slate-400 text-xs mt-1 mb-4 leading-relaxed max-w-xs font-light">
        Be the first to ask questions, offer feedback, or share ideas with other Python enthusiasts!
      </p>
      {onFocusInput && (
        <button
          type="button"
          onClick={onFocusInput}
          className="bg-teal hover:bg-slate-900 text-white cursor-pointer px-3.5 py-1.5 rounded-lg border border-slate-100 font-bold text-xs shadow-xs hover:shadow-sm transition active:scale-95"
        >
          Add Comment
        </button>
      )}
    </div>
  );
};
