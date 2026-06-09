import React from "react";
import { ArrowLeft, Code, Sparkles, BookOpen, Layers } from "lucide-react";
import { motion } from "motion/react";
import { PythonCodeExample, CommunitySubmission } from "../types";

interface ProfilePageProps {
  author: string;
  pythonCodes: PythonCodeExample[];
  communitySubmissions: CommunitySubmission[];
  onNavigate: (page: string) => void;
}

export default function ProfilePage({ author, pythonCodes, communitySubmissions, onNavigate }: ProfilePageProps) {
  
  // Combine all items authored by this user
  const userCreations = [
    ...pythonCodes.filter(c => c.author?.toLowerCase() === author?.toLowerCase()),
    ...communitySubmissions.filter(c => c.author?.toLowerCase() === author?.toLowerCase())
  ];

  // Helper colors for difficulty badges
  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "Beginner": return "text-emerald-500 bg-emerald-50 border-emerald-100";
      case "Intermediate": return "text-amber-500 bg-amber-50 border-amber-100";
      case "Advanced": return "text-rose-500 bg-rose-50 border-rose-100";
      default: return "text-slate-500 bg-slate-50 border-slate-100";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8 font-sans text-slate-800"
    >
      {/* Navigation Line & Back Action button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate("python")}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Python Playground</span>
        </button>
      </div>

      {/* Profile summary hero banner */}
      <div className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-peach to-amber-400 p-0.5 shadow-lg">
              <div className="w-full h-full rounded-2xl bg-[#0F172A] flex items-center justify-center text-3xl font-extrabold text-peach font-display uppercase">
                {author ? author[0] : "U"}
              </div>
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-peach/10 border border-peach/25 text-peach text-[10px] font-mono uppercase tracking-wider font-semibold">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <span>Verified Creative Contributor</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">@{author || "unknown"}</h1>
              <p className="text-slate-400 text-xs font-light max-w-sm">
                Examining algorithmic code blueprints and custom Python solutions developed by @{author}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/40 backdrop-blur border border-slate-700/50 p-4 rounded-xl">
            <div className="text-left">
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none">Blueprints</p>
              <p className="text-2xl font-bold font-mono text-peach mt-1">{userCreations.length}</p>
            </div>
            <div className="h-8 w-[1px] bg-slate-700" />
            <div className="text-left">
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none font-semibold">Level Tier</p>
              <p className="text-xs font-bold text-emerald-400 mt-2">Active Student</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main creations grid and portfolio listings */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold font-display text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-4 h-4 text-peach" />
            <span>Interactive Blueprints</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 font-semibold">{userCreations.length} total modules</span>
        </div>

        {userCreations.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <Code className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-600">No creations uploaded yet</p>
            <p className="text-xs text-slate-400">Contribute some python code to show off your custom blueprints!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userCreations.map((item, index) => (
              <motion.div
                key={item.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-lg transition duration-300 group relative"
              >
                <div className="space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className={`inline-block px-2.5 py-0.5 text-[9px] font-mono rounded font-bold uppercase tracking-wider border ${getDifficultyColor(item.difficulty)}`}>
                      {item.difficulty}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 font-medium lowercase">
                      #{("category" in item ? (item as any).category : "") || (item as any).type || "script"}
                    </span>
                  </div>

                  <h3 className="font-display font-extrabold text-sm text-slate-900 tracking-tight group-hover:text-peach transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-500 font-light leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {item.tags?.slice(0, 2).map((tag, i) => (
                      <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-50 border border-slate-100 text-slate-500">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => onNavigate("python")}
                    className="text-[10px] font-mono font-bold text-peach group-hover:underline flex items-center gap-1"
                  >
                    <span>Run Sandbox</span>
                    <ArrowLeft className="w-3 h-3 rotate-180" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
