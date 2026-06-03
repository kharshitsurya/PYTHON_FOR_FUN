import { Sparkles, Terminal, Compass, Bookmark, Award, Code2, Users, ArrowUpRight, CheckCircle2, UserCheck, Flame } from "lucide-react";
import { UserSession, PythonCodeExample, TurtleSample, CommunitySubmission } from "../types";

interface DashboardPageProps {
  currentUser: UserSession;
  allCodes: PythonCodeExample[];
  allTurtles: TurtleSample[];
  communitySubmissions: CommunitySubmission[];
  setActivePage: (p: string) => void;
}

export default function DashboardPage({
  currentUser,
  allCodes,
  allTurtles,
  communitySubmissions,
  setActivePage
}: DashboardPageProps) {
  
  // Resolve bookmarks objects listings
  const bookmarkedCodes = allCodes.filter(c => currentUser.bookmarkedIds.includes(c.id));

  // Filter user's individual uploads matching author = username
  const userUploads = communitySubmissions.filter(sub => sub.author.toLowerCase() === currentUser.username.toLowerCase());

  // Determine user rank title based on accumulated XP!
  const getUserRank = (xp: number) => {
    if (xp < 50) return "Syntax Novice";
    if (xp < 150) return "Loop Apprentice";
    if (xp < 250) return "Turtle Architect";
    return "Grand Python Master";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen">
      
      {/* 1. Welcoming Hero row card */}
      <div className="sketch-card p-6 md:p-8 bg-white border-slate-100 text-left flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        
        {/* Ribbon decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal/15 rounded-full blur-xl"></div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-[#FF9B6A] to-[#F8854B] rounded-2xl flex items-center justify-center font-display text-2xl font-black text-white uppercase select-none shadow-md shadow-[#FF9B6A]/20">
            {currentUser.username[0]}
          </div>
          <div className="space-y-1 text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-xl text-navy">@{currentUser.username}</span>
              <span className="px-2.5 py-0.5 bg-slate-900 text-white font-mono text-[9px] rounded font-semibold uppercase tracking-wider">
                {getUserRank(currentUser.xp)}
              </span>
            </div>
            <p className="text-slate-400 text-xs font-mono font-medium">{currentUser.email}</p>
          </div>
        </div>

        {/* STATS COUNT OVERVIEW */}
        <div className="flex gap-4 md:gap-8 relative z-10 font-sans">
          
          <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 border border-amber-200/60 rounded-2xl shadow-sm text-center w-28">
            <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500 mx-auto mb-1 animate-bounce" />
            <p className="font-mono text-xl font-black text-navy">{currentUser.xp}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Knowledge XP</p>
          </div>

          <div className="bg-gradient-to-br from-sky-50 to-sky-100/50 p-4 border border-sky-200/60 rounded-2xl shadow-sm text-center w-28">
            <Bookmark className="w-5 h-5 text-sky-600 mx-auto mb-1" />
            <p className="font-mono text-xl font-black text-navy">{currentUser.bookmarkedIds.length}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Saved Codes</p>
          </div>

          <div className="bg-gradient-to-br from-teal-50 to-teal-100/30 p-4 border border-teal-100 rounded-2xl shadow-sm text-center w-28">
            <Users className="w-5 h-5 text-teal mx-auto mb-1" />
            <p className="font-mono text-xl font-black text-navy">{userUploads.length}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Your Uploads</p>
          </div>

        </div>

      </div>

      {/* Split section layouts: milestones & bookmarks on left, uploads or submissions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Roadmap milestones & progress checkmarks */}
        <div className="lg:col-span-6 space-y-6 text-left">
          <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
            <Award className="w-5 h-5 text-teal animate-pulse" />
            <span>Learning Milestones unlocked</span>
          </h2>

          <div className="sketch-card p-6 space-y-4 bg-white border-slate-100">
            <div className="space-y-4">
              
              <div className="flex gap-3.5 items-start p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-xs text-navy">Module 01: Core Syntax Blocks -- <strong className="text-emerald-600 text-[10px] uppercase">Unlocked</strong></h4>
                  <p className="text-slate-500 text-xs font-light leading-relaxed">
                    You have successfully established understanding of variables, conditions, string indexes, and basic CLI outputs.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-xs text-navy">Module 02: Loops & Sequences -- <strong className="text-emerald-600 text-[10px] uppercase">Unlocked</strong></h4>
                  <p className="text-slate-500 text-xs font-light leading-relaxed">
                    Command repetitive structures using standard list comprehensions, filter conditionals, and dictionary ranges.
                  </p>
                </div>
              </div>

              <div className={`flex gap-3.5 items-start p-3.5 rounded-xl border ${currentUser.xp >= 150 ? "bg-slate-50 border-slate-200 text-slate-800" : "bg-slate-100 border-dashed border-slate-300 text-slate-400"}`}>
                <Flame className={`w-5 h-5 shrink-0 mt-0.5 ${currentUser.xp >= 150 ? "text-orange-500 animate-pulse" : "text-slate-400"}`} />
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-xs">
                    Module 03: Turtle Vectors Art -- {currentUser.xp >= 150 ? <strong className="text-emerald-600 text-[10px] uppercase">Unlocked</strong> : "Requires 150 XP"}
                  </h4>
                  <p className="text-xs font-light leading-relaxed">
                    Map mathematical coordinates sequentially to draw neon geometries. Trigger animations inside the Art studio!
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Bookmarks list & dynamic Upload list */}
        <div className="lg:col-span-6 space-y-6 text-left">
          
          {/* SECTION A: Saved codes bookmarks */}
          <div className="space-y-4">
            <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
              <Bookmark className="w-5 h-5 text-sky-600" />
              <span>Saved Bookmarks ({bookmarkedCodes.length})</span>
            </h2>

            {bookmarkedCodes.length === 0 ? (
              <div className="hand-dash p-8 text-center text-slate-400 rounded-xl">
                <p className="text-xs font-semibold">No saved bookmarks yet.</p>
                <p className="text-[10px] font-light mt-0.5">Click 'Bookmark' inside the compiler workspace to pin material!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarkedCodes.map((bc) => (
                  <div key={bc.id} className="p-4 flex items-center justify-between bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition">
                    <div className="space-y-1 text-left">
                      <h4 className="font-display font-bold text-xs text-navy leading-none">{bc.title}</h4>
                      <p className="text-[10px] text-slate-500 font-light font-mono">Category: {bc.category} -- {bc.difficulty}</p>
                    </div>
                    <button
                      onClick={() => setActivePage("python")}
                      className="bg-sky-50 text-sky-700 hover:bg-sky-100/80 font-bold text-[10px] px-3 py-1.5 rounded-lg transition cursor-pointer"
                      id={`dash-load-bookmarked-${bc.id}`}
                    >
                      Load Editor
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION B: Your uploaded items */}
          <div className="space-y-4">
            <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
              <Terminal className="w-5 h-5 text-teal" />
              <span>Your Uploaded Materials ({userUploads.length})</span>
            </h2>

            {userUploads.length === 0 ? (
              <div className="hand-dash p-8 text-center text-slate-400 rounded-xl">
                <p className="text-xs font-semibold">No creations published yet.</p>
                <p className="text-[10px] font-light mt-0.5">Publish your code using the uploads layout to share with other students!</p>
                <button
                  onClick={() => setActivePage("upload")}
                  className="sketch-button-secondary text-[10px] py-1 px-2.5 mt-2.5 cursor-pointer"
                  id="dashboard-upload-now-cta"
                >
                  Upload now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {userUploads.map((up) => (
                  <div key={up.id} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-sans font-bold text-xs text-navy leading-none">{up.title}</h4>
                        <span className="text-[8px] bg-teal/10 text-teal py-0.5 px-1 border border-teal/20 rounded font-bold font-mono">
                          {up.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-normal line-clamp-1">{up.description}</p>
                    </div>
                    <button
                      onClick={() => setActivePage(up.type === "turtle" ? "turtle" : "python")}
                      className="text-teal hover:text-navy cursor-pointer font-bold text-xs"
                      id={`dash-run-upload-${up.id}`}
                    >
                      Test Run →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
