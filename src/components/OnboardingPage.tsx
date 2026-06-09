import { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { motion } from "motion/react";
import { Sparkles, ArrowRight, Check, AlertCircle, RefreshCw } from "lucide-react";
import Logo from "./Logo";

interface OnboardingPageProps {
  onOnboardingComplete: () => void;
}

export default function OnboardingPage({ onOnboardingComplete }: OnboardingPageProps) {
  const { user, onboardUser, isSupabaseConfigured } = useAuth();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🐍");
  const [bio, setBio] = useState("");
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [checking, setChecking] = useState(false);
  const [valid, setValid] = useState<boolean | null>(null);
  const [validMsg, setValidMsg] = useState("");
  
  const [submitting, setSubmitting] = useState(false);

  const avatars = [
    { emoji: "🐍", label: "Pythonist", bg: "bg-emerald-50 border-emerald-100 text-emerald-600" },
    { emoji: "🐢", label: "Turtle Master", bg: "bg-teal-50 border-teal-100 text-teal-650" },
    { emoji: "⚡", label: "Logic Sparks", bg: "bg-amber-50 border-amber-100 text-amber-600" },
    { emoji: "🚀", label: "Sandbox Cadet", bg: "bg-indigo-50 border-indigo-100 text-indigo-600" },
    { emoji: "🧠", label: "Syntax Analyst", bg: "bg-sky-50 border-sky-100 text-sky-600" },
    { emoji: "🎨", label: "Pixel Artist", bg: "bg-rose-50 border-rose-100 text-rose-600" },
  ];

  // Auto fill full name if metaloaded
  useEffect(() => {
    if (user?.user_metadata?.full_name) {
      setFullName(user.user_metadata.full_name);
    }
  }, [user]);

  // Clean username feedback
  const handleUsernameChange = (val: string) => {
    const cleaned = val.replace(/\s+/g, "").toLowerCase();
    setUsername(cleaned);
    setValid(null);
    setValidMsg("");
    setError(null);
  };

  const validateUsernameText = (name: string) => {
    if (name.length < 3) {
      return "Username must be at least 3 characters.";
    }
    if (name.length > 32) {
      return "Username cannot be more than 32 characters.";
    }
    if (!/^[a-zA-Z0-9_]+$/.test(name)) {
      return "Usernames can only contain letters, numbers, and underscores.";
    }
    return null;
  };

  // Check username availability
  const checkAvailability = async () => {
    const textErr = validateUsernameText(username);
    if (textErr) {
      setValid(false);
      setValidMsg(textErr);
      return;
    }

    setChecking(true);
    setValid(null);
    setValidMsg("");
    setError(null);

    try {
      if (isSupabaseConfigured) {
        const { supabase } = await import("../lib/supabase");
        const { data, error: checkError } = await supabase
          .from("profiles")
          .select("username")
          .eq("username", username)
          .maybeSingle();

        if (checkError) throw checkError;

        if (data) {
          setValid(false);
          setValidMsg("This username is already taken.");
        } else {
          setValid(true);
          setValidMsg("Excellent choice! Username is available.");
        }
      } else {
        // Mock DB evaluation
        const mockProfiles = JSON.parse(localStorage.getItem("pff_mock_profiles") || "[]");
        const exists = mockProfiles.find((p: any) => p.username.toLowerCase() === username.toLowerCase());
        if (exists) {
          setValid(false);
          setValidMsg("This username is already taken.");
        } else {
          setValid(true);
          setValidMsg("Excellent choice! Username is available.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to run availability checks. Try again!");
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const textErr = validateUsernameText(username);
    if (textErr) {
      setError(textErr);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // onboard!
      await onboardUser(username, fullName, selectedAvatar);
      setSuccess(true);
      setTimeout(() => {
        onOnboardingComplete();
      }, 1200);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected failure occurred while saving profile.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center p-4 md:p-8 bg-bg-light" id="onboarding-view">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl bg-white border border-slate-200/80 shadow-xl rounded-3xl p-6 md:p-10 font-sans space-y-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal to-peach"></div>

        {/* Head Branding */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <Logo type="full" className="w-[200px]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 font-mono">
            Setup Creator Trajectory
          </p>
          <h2 className="text-2xl font-black font-display text-navy tracking-tight">
            Claim Your Creator ID
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Welcome to the laboratory! Before compiling codes or publishing turtle drawings, select your unique explorer username.
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-rose-800">Validation Issue</h4>
              <p className="text-xs text-rose-605 leading-relaxed">{error}</p>
            </div>
          </motion.div>
        )}

        {success ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold animate-bounce shadow-sm">
              ✨
            </div>
            <h3 className="font-display font-extrabold text-xl text-navy">Identity Claimed!</h3>
            <p className="text-sm text-slate-500 animate-pulse">Initializing developer dashboard sandbox...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. Username Field */}
            <div className="space-y-2">
              <label htmlFor="onboarding-username" className="block text-xs font-bold text-navy uppercase tracking-wider font-mono">
                Creator Username <span className="text-peach">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm font-mono select-none">
                    @
                  </span>
                  <input
                    id="onboarding-username"
                    required
                    type="text"
                    autoComplete="off"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="coder_anonymous"
                    className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-teal rounded-2xl pl-9 pr-4 py-3 text-sm font-bold text-navy outline-none transition shadow-inner font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={checkAvailability}
                  disabled={checking || username.length < 3}
                  className="bg-navy hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-bold px-4 py-3 rounded-2xl cursor-pointer transition flex items-center gap-1.5 shrink-0"
                >
                  {checking ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Verify"
                  )}
                </button>
              </div>

              {validMsg && (
                <motion.p 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`text-[11px] font-semibold flex items-center gap-1 font-mono ${
                    valid ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {valid ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{validMsg}</span>
                </motion.p>
              )}
            </div>

            {/* 2. Full Name */}
            <div className="space-y-2">
              <label htmlFor="onboarding-fullname" className="block text-xs font-bold text-navy uppercase tracking-wider font-mono">
                Full / Display Name <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                id="onboarding-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Python Creator"
                className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-teal rounded-2xl px-4 py-3 text-sm font-semibold text-navy outline-none transition"
              />
            </div>

            {/* 3. Avatar Picker */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-navy uppercase tracking-wider font-mono">
                Choose Starter Badge Avatar <span className="text-peach">*</span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {avatars.map((av) => {
                  const isSelected = selectedAvatar === av.emoji;
                  return (
                    <button
                      key={av.emoji}
                      type="button"
                      onClick={() => setSelectedAvatar(av.emoji)}
                      className={`h-16 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition transform duration-200 relative group select-none ${
                        isSelected 
                          ? "border-teal scale-[1.05] bg-teal/5 shadow-md" 
                          : "border-slate-100 bg-white hover:border-slate-200 hover:scale-[1.01]"
                      }`}
                      title={av.label}
                    >
                      <span className="text-2xl">{av.emoji}</span>
                      <span className="text-[9px] font-semibold text-slate-400 mt-1 uppercase font-mono group-hover:text-slate-500">
                        {av.label.split(" ")[0]}
                      </span>
                      {isSelected && (
                        <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-teal text-white flex items-center justify-center text-[8px] font-bold shadow-sm">
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Mini Bio */}
            <div className="space-y-2">
              <label htmlFor="onboarding-bio" className="block text-xs font-bold text-navy uppercase tracking-wider font-mono">
                Short Creator Bio <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="onboarding-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Hi, I am excited to build procedural algorithms and draw recursive turtle arts on Python for Fun!"
                className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 focus:border-teal rounded-2xl px-4 py-3 text-sm font-medium text-navy outline-none transition resize-none leading-relaxed"
              />
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={submitting || (isSupabaseConfigured && valid !== true) || (!isSupabaseConfigured && username.length < 3)}
              className="w-full py-4 text-sm font-black text-white bg-teal hover:bg-[#0C5F63] disabled:bg-slate-100 disabled:text-slate-400 rounded-2xl transition-all shadow-md hover:shadow-lg disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer border-b-4 border-teal-850 hover:border-transparent outline-none"
            >
              {submitting ? (
                <span>Locking Identity...</span>
              ) : (
                <>
                  <span>Initialize Trajectory</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
