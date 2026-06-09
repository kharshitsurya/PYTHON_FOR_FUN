import React from "react";
import { Check, EyeOff, RotateCcw, Trash, AlertTriangle, ShieldAlert } from "lucide-react";

interface ModerationActionsProps {
  commentId: string;
  replyId?: string;
  moderationState: "approved" | "pending" | "hidden" | "deleted";
  isViewerAdmin: boolean;
  isFlagged?: boolean;
  reportsCount?: number;
  onUpdateState: (state: "approved" | "pending" | "hidden" | "deleted") => void;
  onReport?: () => void;
  hasReported?: boolean;
}

export const ModerationActions: React.FC<ModerationActionsProps> = ({
  commentId,
  replyId,
  moderationState,
  isViewerAdmin,
  isFlagged = false,
  reportsCount = 0,
  onUpdateState,
  onReport,
  hasReported = false
}) => {
  if (isViewerAdmin) {
    return (
      <div 
        className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 border border-slate-200/60 rounded-xl max-w-full select-none"
        id={`mod-actions-${commentId}${replyId ? `-${replyId}` : ""}`}
      >
        <div className="flex items-center gap-1 mr-2 px-1 text-slate-400 font-mono text-[9px] uppercase tracking-wider shrink-0">
          <ShieldAlert className="w-3.5 h-3.5 text-rose-500 stroke-[2]" />
          <span>Status: {moderationState}</span>
          {isFlagged && <span className="text-rose-500 font-extrabold ml-1 animate-pulse">[Flagged]</span>}
          {reportsCount > 0 && <span className="text-rose-500">({reportsCount} reports)</span>}
        </div>

        <div className="flex items-center gap-1 flex-wrap shrink-0">
          {moderationState !== "approved" && (
            <button
              type="button"
              onClick={() => onUpdateState("approved")}
              className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-100 hover:border-transparent px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase transition scale-95 hover:scale-100 cursor-pointer"
              title="Approve post live"
            >
              <Check className="w-2.5 h-2.5 stroke-[2.5]" />
              <span>Approve</span>
            </button>
          )}

          {moderationState !== "hidden" && (
            <button
              type="button"
              onClick={() => onUpdateState("hidden")}
              className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white border border-amber-100 hover:border-transparent px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase transition scale-95 hover:scale-100 cursor-pointer"
              title="Hide comment from public"
            >
              <EyeOff className="w-2.5 h-2.5" />
              <span>Hide</span>
            </button>
          )}

          {moderationState === "hidden" && (
            <button
              type="button"
              onClick={() => onUpdateState("approved")}
              className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-100 hover:border-transparent px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase transition scale-95 hover:scale-100 cursor-pointer"
              title="Restore visibility to general public"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Restore</span>
            </button>
          )}

          {moderationState !== "deleted" && (
            <button
              type="button"
              onClick={() => onUpdateState("deleted")}
              className="inline-flex items-center gap-1 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-100 hover:border-transparent px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase transition scale-95 hover:scale-100 cursor-pointer"
              title="Soft-delete comment"
            >
              <Trash className="w-2.5 h-2.5" />
              <span>Del</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Safe guest/creator interactions interface (e.g. Flagging/Reporting)
  if (onReport && moderationState === "approved") {
    return (
      <div className="inline-flex items-center gap-2 select-none">
        <button
          type="button"
          disabled={hasReported}
          onClick={onReport}
          className={`text-[10px] font-semibold transition flex items-center gap-1 font-mono px-2 py-0.5 rounded-md ${
            hasReported 
              ? "text-orange-500 bg-orange-50 cursor-default" 
              : "text-slate-400 hover:text-orange-500 hover:bg-orange-50/50 cursor-pointer"
          }`}
          title="Flag this comment to review for platform policies"
        >
          <AlertTriangle className="w-3 h-3 stroke-[2]" />
          <span>{hasReported ? "Reported" : "Report"}</span>
        </button>
        {reportsCount > 0 && (
          <span className="text-[9px] text-slate-400 font-mono">({reportsCount} flaggings)</span>
        )}
      </div>
    );
  }

  return null;
};
