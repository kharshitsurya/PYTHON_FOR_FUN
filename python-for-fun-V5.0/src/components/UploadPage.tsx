import { useState, FormEvent } from "react";
import { UploadCloud, FileCode2, HelpCircle, Check, Users, Sparkles, ChevronRight, Terminal, Info } from "lucide-react";
import { CommunitySubmission, UserSession, DifficultyLevel } from "../types";

interface UploadPageProps {
  currentUser: UserSession;
  onAddSubmission: (submission: CommunitySubmission) => void;
  setActivePage: (page: string) => void;
}

export default function UploadPage({ currentUser, onAddSubmission, setActivePage }: UploadPageProps) {
  
  // Guard for guest users - they must sign in / sign up before publishing content
  if (!currentUser.isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-16 space-y-12 min-h-screen flex items-center justify-center">
        <div className="relative max-w-2xl w-full">
          {/* background decoration */}
          <div className="absolute -bottom-4 -left-4 w-full h-full border border-dashed border-slate-200 rounded-3xl -z-10 bg-slate-50/40"></div>
          
          <div className="sketch-card p-8 md:p-12 bg-white text-left space-y-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[6px] bg-[#FF9B6A]"></div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-200 text-xs font-bold text-navy shadow-sm">
                <Users className="w-4 h-4 text-peach" />
                <span>Ecosystem Security Verified</span>
              </div>
              
              <h2 className="font-display font-black text-2xl md:text-3xl text-navy">
                Join the Student Creator Network
              </h2>
              
              <p className="text-slate-650 text-sm font-light leading-relaxed">
                To guarantee organic, high-fidelity content inside our common learning boards, we limit script publishing to signed-in students. Join our free creative workspace to start publishing!
              </p>
            </div>

            {/* Premium feature highlight list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex gap-2.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
                <Sparkles className="w-5 h-5 text-teal shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h4 className="text-xs font-bold text-navy">Earn Knowledge XP</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    Get +30 XP points awarded for each program or spiral art you share.
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
                <Check className="w-5 h-5 text-[#FF9B6A] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-navy">Personal Workbook</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    Track your customized scripts, bookmarked materials, and achievements.
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
                <Users className="w-5 h-5 text-[#5F8F97] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-navy">Author Attribution</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    Every code preview shows your nickname, bio stats, and role.
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
                <Terminal className="w-5 h-5 text-navy shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-navy">Live Debugger Sandbox</h4>
                  <p className="text-[10px] text-slate-500 font-light leading-normal">
                    Test, edit, and visualize scripts interactively in your browser.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => setActivePage("home")}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-250 text-slate-600 text-xs font-bold rounded-xl transition cursor-pointer"
                id="upload-auth-cancel"
              >
                Explore Playground
              </button>
              
              <button
                onClick={() => setActivePage("login")}
                className="sketch-button-teal text-xs py-2.5 px-6 font-bold flex items-center gap-1.5 cursor-pointer shadow-md hover:scale-102 transition"
                id="upload-auth-signin"
              >
                <span>Sign In or Create Account</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Form values
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<"python" | "turtle">("python");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Beginner");
  const [tagsRaw, setTagsRaw] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !code.trim()) return;

    setIsSubmitting(true);

    const tagsArray = tagsRaw
      .split(",")
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const newSubmission: CommunitySubmission = {
      id: `sub-${Date.now()}`,
      type,
      title: title.trim(),
      description: description.trim(),
      code: code.trim(),
      tags: tagsArray.length > 0 ? tagsArray : ["community", type],
      author: currentUser.username || "GuestCoder",
      difficulty
    };

    setTimeout(() => {
      onAddSubmission(newSubmission);
      setIsSubmitting(false);
      setSuccess(true);
      
      // clean form values
      setTitle("");
      setDescription("");
      setCode("");
      setTagsRaw("");
      
      // redirect back
      setTimeout(() => {
        setActivePage(type === "turtle" ? "turtle" : "python");
      }, 1500);

    }, 1300);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen">
      
      {/* Page Header */}
      <div className="border-b border-slate-100 pb-6 space-y-2 text-left">
        <div className="flex items-center gap-1.5 text-teal text-xs font-bold uppercase tracking-wider font-sans">
          <UploadCloud className="w-4 h-4 text-teal animate-bounce" />
          <span>Showcase your custom creations</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-navy">
          Upload Content
        </h1>
        <p className="text-slate-500 text-sm max-w-xl">
          Publish clean programs or spiral Turtle commands directly into the shared student network. Submissions appear immediately across learning lists.
        </p>
      </div>

      {/* Main Upload Grid splits into guidelines and actual submission wizard form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Educational upload guidelines */}
        <div className="lg:col-span-4 space-y-5 text-left">
          <h3 className="font-display font-extrabold text-base text-navy px-1 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-5 h-5 text-teal" />
            <span>Publishing Guidelines</span>
          </h3>

          {/* Guidelines notes */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="space-y-1">
              <h4 className="font-display font-bold text-xs text-navy uppercase">1. Keep it educational</h4>
              <p className="text-slate-500 text-xs font-light leading-relaxed">
                Provide concise title headers and descriptive tags to help younger students grasp your program's concepts instantly.
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-display font-bold text-xs text-navy uppercase">2. Syntax limits</h4>
              <p className="text-slate-500 text-xs font-light leading-relaxed">
                For Turtle geometries, use the standard command sequences: <strong className="text-teal font-mono">forward()</strong>, <strong className="text-teal font-mono">right()</strong>, <strong className="text-teal font-mono">left()</strong>, and <strong className="text-teal font-mono border border-slate-200">color()</strong> to ensure automatic visual rendering.
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-display font-bold text-xs text-navy uppercase">3. Rewards program</h4>
              <p className="text-slate-500 text-xs font-light leading-relaxed">
                Successful submittals award automatic session Knowledge XP increments and listing on your global course workbook!
              </p>
            </div>
          </div>

          {/* Connected profiles notice */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-slate-600">
            <Users className="w-5 h-5 text-[#5F8F97] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-navy">Connected username:</p>
              <p className="font-mono text-teal">@{currentUser.username}</p>
              <p className="text-[10px] text-slate-400 mt-1 font-light">Submissions will be verified and attributed to your profile.</p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Form */}
        <div className="lg:col-span-8 relative">
          
          <div className="sketch-card p-6 md:p-8 bg-white border-slate-100 text-left space-y-6">
            <div className="absolute top-0 left-0 w-full h-[6px] bg-[#FF9B6A]"></div>

            {success ? (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in text-navy font-sans text-xs">
                <div className="w-14 h-14 bg-emerald-100 rounded-full border border-emerald-500 flex items-center justify-center animate-bounce shadow">
                  <Check className="w-8 h-8 text-emerald-600" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display font-extrabold text-base">Creations Published!</h4>
                  <p className="text-slate-500 text-xs font-light max-w-xs leading-relaxed">
                    Your code was successfully compiled and listed in the community showcase list. Redirecting back to study space...
                  </p>
                </div>
                <span className="text-[10px] font-mono text-teal font-semibold animate-pulse">Running stream callback... ✓</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs text-navy">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Select types: python vs turtle */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-navy text-[10px] uppercase">Program Category <span className="text-rose-500">*</span></label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as "python" | "turtle")}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                    >
                      <option value="python">Python Console Snippet</option>
                      <option value="turtle">Turtle Visual Geometry</option>
                    </select>
                  </div>

                  {/* Select difficulties */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-navy text-[10px] uppercase">Difficulty Tier <span className="text-rose-500">*</span></label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                    >
                      <option value="Beginner">Beginner Milestone</option>
                      <option value="Intermediate">Intermediate Challenge</option>
                      <option value="Advanced">Advanced Architecture</option>
                    </select>
                  </div>

                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label className="font-bold text-navy text-[10px] uppercase">Tutorial Title <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Shimmering Radial Star, Custom RPG Inventory"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm animate-fade-in"
                    id="upload-title-field"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="font-bold text-navy text-[10px] uppercase">Descriptive Summary <span className="text-rose-500">*</span></label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Short summary detailing algorithms or linear properties compiled inside this logic block."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm resize-none"
                    id="upload-desc-field"
                  />
                </div>

                {/* Custom Tags raw comma-separated lists */}
                <div className="space-y-1.5">
                  <label className="font-bold text-navy text-[10px] uppercase">Comma-Separated Keywords (Tags)</label>
                  <input
                    type="text"
                    placeholder="E.g. loops, spirals, security, math, nested"
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                    id="upload-tags-field"
                  />
                </div>

                {/* Source code editing block */}
                <div className="space-y-1.5">
                  <label className="font-bold text-navy text-[10px] uppercase flex justify-between">
                    <span>Source Code Block <span className="text-rose-500">*</span></span>
                    <span className="text-slate-400 font-normal">Standard Python formatting</span>
                  </label>
                  
                  <div className="rounded-2xl overflow-hidden bg-slate-950 p-4 border border-slate-900 shadow-xl font-mono text-xs">
                    <textarea
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      rows={12}
                      className="w-full bg-transparent border-0 outline-none text-slate-200 font-mono font-semibold leading-relaxed focus:text-white"
                      placeholder={type === "turtle" ? `# Write Python Turtle coordinates below\nspeed(10)\ncolor("#FF9B6A")\nfor i in range(36):\n    forward(i * 3)\n    right(91)` : `# Write Python Console statements below\ndef custom_print():\n    print("Hello from creative community!")\ncustom_print()`}
                      id="upload-code-field"
                      spellCheck={false}
                    />
                  </div>
                </div>

                {/* Send action triggers */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sketch-button-teal text-xs py-2.5 px-6 font-bold flex items-center justify-center gap-1 ml-auto cursor-pointer"
                    id="upload-form-submit-btn"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? "Uploading packet data..." : "Publish Creation"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </form>
            )}

          </div>

          {/* Background offset card decoration */}
          <div className="absolute -bottom-4 -left-4 w-full h-full border border-dashed border-slate-200 rounded-3xl -z-10 bg-slate-50/40"></div>
        </div>

      </div>

    </div>
  );
}
