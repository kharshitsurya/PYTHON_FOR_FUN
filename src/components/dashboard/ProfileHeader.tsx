import React from "react";
import { Sparkles, Bookmark, Users } from "lucide-react";
import { UserSession } from "../../types";

interface ProfileHeaderProps {
  currentUser: UserSession;
  totalUploadCount: number;
  getUserRank: (xp: number) => string;
  savedBookmarksCount: number;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  currentUser,
  totalUploadCount,
  getUserRank,
  savedBookmarksCount
}) => {
  return (
    <div className="sketch-card p-6 md:p-8 bg-white border-slate-100 text-left flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      {/* Ribbon decoration background design */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-teal/15 rounded-full blur-xl pointer-events-none"></div>
      
      <div className="flex items-center gap-4 relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-[#FF9B6A] to-[#F8854B] rounded-2xl flex items-center justify-center font-display text-2xl font-black text-white uppercase select-none shadow-md shadow-[#FF9B6A]/20">
          {currentUser.username[0]}
        </div>
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-extrabold text-xl text-navy">@{currentUser.username}</span>
            <span className="px-2.5 py-0.5 bg-slate-900 text-white font-mono text-[9px] rounded font-semibold uppercase tracking-wider select-none">
              {getUserRank(currentUser.xp)}
            </span>
          </div>
          <p className="text-slate-400 text-xs font-mono font-medium">{currentUser.email}</p>
        </div>
      </div>

      {/* STATS COUNT METADATA GRID DISPLAY */}
      <div className="flex gap-4 md:gap-8 relative z-10 font-sans">
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 border border-amber-200/60 rounded-2xl shadow-sm text-center w-28">
          <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500 mx-auto mb-1 animate-bounce" />
          <p className="font-mono text-xl font-black text-navy">{currentUser.xp}</p>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Knowledge XP</p>
        </div>

        <div className="bg-gradient-to-br from-sky-50 to-sky-100/50 p-4 border border-sky-200/60 rounded-2xl shadow-sm text-center w-28">
          <Bookmark className="w-5 h-5 text-sky-600 mx-auto mb-1" />
          <p className="font-mono text-xl font-black text-navy">{savedBookmarksCount}</p>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Saved Codes</p>
        </div>

        <div className="bg-gradient-to-br from-teal-50 to-teal-100/30 p-4 border border-teal-100 rounded-2xl shadow-sm text-center w-28">
          <Users className="w-5 h-5 text-teal mx-auto mb-1" />
          <p className="font-mono text-xl font-black text-navy">{totalUploadCount}</p>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Your Uploads</p>
        </div>
      </div>
    </div>
  );
};
