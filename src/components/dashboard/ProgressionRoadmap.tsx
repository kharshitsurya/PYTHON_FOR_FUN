import React from "react";
import { motion } from "motion/react";
import { Award, Lock, CheckCircle2 } from "lucide-react";
import { UserSession, CreatorRank, CREATOR_RANKS } from "../../types";

interface ProgressionRoadmapProps {
  currentUser: UserSession;
}

export const ProgressionRoadmap: React.FC<ProgressionRoadmapProps> = ({ currentUser }) => {
  const nextLockedRank = CREATOR_RANKS.find(r => currentUser.xp < r.xpThreshold);
  const currentRank = [...CREATOR_RANKS].reverse().find(r => currentUser.xp >= r.xpThreshold) || CREATOR_RANKS[0];

  let progressPercent = 100;
  let xpTargetText = "Mythic Limit Restored!";
  if (nextLockedRank) {
    const range = nextLockedRank.xpThreshold - currentRank.xpThreshold;
    const currentProgress = currentUser.xp - currentRank.xpThreshold;
    progressPercent = Math.min(100, Math.max(0, Math.round((currentProgress / range) * 100)));
    xpTargetText = `${currentUser.xp} / ${nextLockedRank.xpThreshold} XP to ${nextLockedRank.title}`;
  }

  return (
    <div className="space-y-6 text-left">
      <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
        <Award className="w-5 h-5 text-teal animate-pulse" />
        <span>Creator Progression Platform</span>
      </h2>

      <div className="sketch-card p-5 space-y-4 bg-white border-slate-100 shadow-sm relative overflow-hidden">
        {/* Progress meter bar */}
        <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-3.5 space-y-2 shadow-inner">
          <div className="flex justify-between items-center text-[10px] font-mono select-none">
            <span className="text-slate-500 font-semibold tracking-wider uppercase">Next Rank Pipeline</span>
            <span className="text-peach font-extrabold">{xpTargetText}</span>
          </div>
          <div className="w-full h-2 bg-slate-200/50 rounded-full overflow-hidden border border-slate-200/20">
            <div 
              className="h-full bg-gradient-to-r from-teal via-indigo-400 to-[#FF9B6A] rounded-full transition-all duration-700 ease-out" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Scrollable list/table of creator levels */}
        <div className="space-y-2.5 max-h-[385px] overflow-y-auto pr-1.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          {CREATOR_RANKS.map((rank, index) => {
            const isUnlocked = currentUser.xp >= rank.xpThreshold;
            return (
              <motion.div 
                key={rank.title} 
                initial={{ opacity: 0, y: 15, scale: 0.97 }}
                animate={{ 
                  opacity: isUnlocked ? 1 : 0.85, 
                  y: 0, 
                  scale: 1 
                }}
                transition={{ 
                  type: "spring",
                  stiffness: 120,
                  damping: 16,
                  delay: Math.min(index * 0.04, 0.4) 
                }}
                className={`flex gap-3 items-start p-3 rounded-xl border transition-colors duration-200 bg-slate-50/60 ${
                  isUnlocked 
                    ? "border-slate-200/85 text-slate-800 shadow-3xs" 
                    : "border-dashed border-slate-250/30 text-slate-400"
                }`}
                style={isUnlocked && rank.accent ? { borderLeft: `3px solid ${rank.accent}` } : {}}
              >
                <div className="shrink-0 mt-0.5 select-none">
                  {isUnlocked ? (
                    <div className="w-5.5 h-5.5 rounded-lg bg-emerald-50 border border-emerald-250 flex items-center justify-center text-emerald-500 shadow-3xs">
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="w-5.5 h-5.5 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}
                </div>
                
                <div className="space-y-1 text-left flex-grow min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm shrink-0">{rank.emoji}</span>
                      <h4 className={`font-display font-black text-xs min-w-0 truncate ${isUnlocked ? "text-navy" : "text-slate-500"}`}>
                        {rank.title}
                      </h4>
                    </div>
                    
                    <div className="flex items-center gap-1.5 shrink-0 select-none">
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-black font-mono border uppercase tracking-wider ${rank.badgeBg}`}>
                        {rank.badgeText}
                      </span>
                      {isUnlocked ? (
                        <span className="text-[7.5px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                          Unlocked
                        </span>
                      ) : (
                        <span className="text-[7.5px] text-slate-500 bg-slate-100 border border-slate-150 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                          Unlocks at {rank.xpThreshold} XP
                        </span>
                      )}
                    </div>
                  </div>
                  <p className={`text-[10.5px] leading-relaxed ${isUnlocked ? "text-slate-500 font-light" : "text-slate-500/80 font-light italic"}`}>
                    {rank.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
