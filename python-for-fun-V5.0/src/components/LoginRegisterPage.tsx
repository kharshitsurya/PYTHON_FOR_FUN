import { useState, FormEvent } from "react";
import { User, Lock, Mail, CheckCircle2, ChevronRight, Terminal, Award, Sparkles } from "lucide-react";
import { UserSession } from "../types";

interface LoginRegisterPageProps {
  onLoginSuccess: (session: UserSession) => void;
  setActivePage: (p: string) => void;
}

export default function LoginRegisterPage({ onLoginSuccess, setActivePage }: LoginRegisterPageProps) {
  
  // Tab control: login vs register
  const [isLogin, setIsLogin] = useState(true);

  // Form states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !pwd.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccessOverlay(true);
      
      const sessionData: UserSession = {
        username: username.trim(),
        email: email.trim().toLowerCase() || `${username.trim().toLowerCase()}@example.com`,
        isLoggedIn: true,
        xp: isLogin ? 120 : 150, // bonus 30 XP if they register!
        unlockedRoadmap: ["01", "02"], // standard starter levels
        bookmarkedIds: ["py-fizzbuzz"] // standard starter bookmarks
      };

      setTimeout(() => {
        onLoginSuccess(sessionData);
        setActivePage("dashboard"); // redirect instantly to dashboard
      }, 1500);

    }, 1100);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 min-h-screen flex items-center justify-center relative">
      
      {/* Background visual geometries */}
      <div className="absolute top-10 right-0 w-36 h-36 border border-dashed border-slate-200 bg-slate-50/20 rounded-full -z-10 animate-spin [animation-duration:20s]"></div>
      <div className="absolute bottom-10 left-0 w-24 h-24 border border-slate-100 bg-slate-50/10 rotate-12 -z-10 animate-pulse"></div>

      <div className="sketch-card p-6 md:p-8 bg-white border-slate-100 w-full text-left relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-[6px] bg-[#5F8F97]"></div>

        {/* Dynamic header toggles */}
        <div className="flex gap-4 border-b border-slate-100 pb-3 mb-6">
          <button
            onClick={() => {
              setIsLogin(true);
              setShowSuccessOverlay(false);
            }}
            className={`font-display font-black text-base cursor-pointer tracking-tight pb-1 border-b-2 transition ${isLogin ? "text-[#0F172A] border-[#5F8F97]" : "text-slate-400 border-transparent hover:text-[#0F172A]"}`}
            id="tab-btn-login"
          >
            Connect Profile
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setShowSuccessOverlay(false);
            }}
            className={`font-display font-black text-base cursor-pointer tracking-tight pb-1 border-b-2 transition ${!isLogin ? "text-[#0F172A] border-[#5F8F97]" : "text-slate-400 border-transparent hover:text-[#0F172A]"}`}
            id="tab-btn-register"
          >
            Create Credentials
          </button>
        </div>

        {/* Authentication Form Block */}
        {!showSuccessOverlay ? (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs text-navy">
            
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-base leading-tight">
                {isLogin ? "Welcome back, developer!" : "Join our creative network!"}
              </h3>
              <p className="text-slate-400 text-[10px] font-sans font-light leading-relaxed">
                {isLogin 
                  ? "Enter your credentials to sync progress blocks, bookmark Turtle arts, and publish code examples."
                  : "Construct a student username and get +150 starting Knowledge XP automatically!"}
              </p>
            </div>

            {/* Inputs lists */}
            <div className="space-y-3 pt-2">
              
              <div className="space-y-1.5">
                <label className="font-bold text-navy text-[10px] uppercase">Username <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="PythonFan12"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 pl-9 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                    id="auth-username-field"
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="font-bold text-navy text-[10px] uppercase">Email address <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="dev@pythonforfun.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 pl-9 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                      id="auth-email-field"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-bold text-navy text-[10px] uppercase">Secret Password <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={pwd}
                    onChange={(e) => setPwd(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 pl-9 font-sans text-xs focus:ring-2 focus:ring-[#5F8F97] focus:outline-none focus:border-[#5f8f97] transition shadow-sm"
                    id="auth-password-field"
                  />
                </div>
              </div>

            </div>

            <div className="pt-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="sketch-button-primary w-full text-center justify-center font-bold text-sm py-2.5 cursor-pointer disabled:opacity-50"
                id="auth-submit"
              >
                <span>{isSubmitting ? "Locking registers..." : isLogin ? "Authorize Session" : "Generate User Index"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </form>
        ) : (
          
          // Successful Login State animation
          <div className="py-12 flex flex-col items-center text-center justify-center space-y-4 animate-fade-in text-navy font-sans text-xs">
            <div className="w-16 h-16 bg-emerald-50 rounded-full border border-emerald-200 flex items-center justify-center shadow-md animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>

            <div className="space-y-1">
              <h4 className="font-display font-extrabold text-base">Profile Connection Valid!</h4>
              <p className="text-slate-500 text-xs font-light max-w-xs px-2 leading-relaxed">
                Credentials matched, initializing student workspace for <strong className="font-bold text-navy">@{username}</strong>. Directing to your personal dashboard...
              </p>
            </div>

            <span className="text-[10px] font-mono text-teal font-extrabold animate-pulse">Running setup sequence logs... ✓</span>
          </div>

        )}

      </div>

    </div>
  );
}
