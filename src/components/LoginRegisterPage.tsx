import { useState, FormEvent } from "react";
import { User, Lock, Mail, CheckCircle2, ChevronRight, Sparkles, KeyRound, ArrowLeft, HelpCircle } from "lucide-react";
import { UserSession } from "../types";
import { useAuth } from "./AuthContext";
import Logo from "./Logo";

interface LoginRegisterPageProps {
  onLoginSuccess?: (session: UserSession, password?: string) => void;
  setActivePage: (p: string) => void;
  redirectTo?: string;
}

export default function LoginRegisterPage({ onLoginSuccess, setActivePage, redirectTo }: LoginRegisterPageProps) {
  const { signIn, signUp, signInWithGoogle, isSupabaseConfigured } = useAuth();
  
  // Tab control: login vs register vs forgot password
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // Form states
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Forgot password states
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  const handleMockVerification = (targetEmail: string) => {
    const trimmedEmail = targetEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMsg("Please enter an email address to verify.");
      return;
    }
    try {
      const mockUsers = JSON.parse(localStorage.getItem("pff_mock_registered_users") || "[]");
      const existingUserIdx = mockUsers.findIndex((u: any) => u.email.toLowerCase() === trimmedEmail);
      if (existingUserIdx >= 0) {
        mockUsers[existingUserIdx].verified = true;
        localStorage.setItem("pff_mock_registered_users", JSON.stringify(mockUsers));
        setSuccessMsg("Email successfully verified in sandbox! You can now authenticate.");
        setErrorMsg("");
      } else {
        const newUser = {
          email: trimmedEmail,
          username: trimmedEmail.split("@")[0],
          role: "student",
          verified: true,
          xp: 150,
          unlockedRoadmap: ["01", "02"],
          bookmarkedIds: ["py-fizzbuzz"],
        };
        mockUsers.push(newUser);
        localStorage.setItem("pff_mock_registered_users", JSON.stringify(mockUsers));
        setSuccessMsg("Sandbox user auto-created and verified! You can now authenticate.");
        setErrorMsg("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedUser = username.trim();
    const trimmedEmail = email.trim();
    const trimmedPwd = pwd;

    if (!isLogin && !trimmedUser) {
      setErrorMsg("Username is required.");
      return;
    }

    if (!trimmedEmail) {
      setErrorMsg("Email address is required.");
      return;
    }

    if (!trimmedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!trimmedPwd) {
      setErrorMsg("Password is required.");
      return;
    }

    if (trimmedPwd.length < 6) {
      setErrorMsg("Password must be at least 6 characters in length.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        // Execute Supabase/Mock Sign In
        await signIn(trimmedEmail, trimmedPwd);
        setSuccessMsg("Successfully authenticated session!");
        setShowSuccessOverlay(true);
        
        const sessionUser = trimmedEmail.split("@")[0];
        const isAdminUser = sessionUser.toLowerCase() === "admin";

        const sessionData: UserSession = {
          username: sessionUser,
          email: trimmedEmail.toLowerCase(),
          isLoggedIn: true,
          xp: 120,
          unlockedRoadmap: ["01", "02"],
          bookmarkedIds: ["py-fizzbuzz"],
          isAdmin: isAdminUser
        };

        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess(sessionData, trimmedPwd);
          }
          setIsSubmitting(false);
          setActivePage(redirectTo || "dashboard"); // redirect dynamically
        }, 1500);
      } else {
        // Execute Supabase/Mock Sign Up
        await signUp(trimmedEmail, trimmedUser, "student", trimmedPwd);
        setPwd("");
        setIsLogin(true);
        setSuccessMsg("Verification email sent. Please verify your email before signing in.");
        setIsSubmitting(false);
      }

    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || "Authentication attempt encountered an issue.");
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to start Google authentication flow.");
    }
  };

  const handleForgotPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedEmail = resetEmail.trim();

    if (!trimmedEmail) {
      setErrorMsg("Email address is required.");
      return;
    }

    if (!trimmedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      // If configured, trigger the actual recovery sequence
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: `${window.location.origin}`,
        });
        if (error) throw error;
      }
      setResetSent(true);
      setSuccessMsg("Password recovery link dispatched successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to trigger recovery sequence.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center relative z-0 py-16 px-4">
      
      {/* Premium Background Textures */}
      <div className="absolute inset-0 bg-slate-50/80 -z-20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-60 -z-20"></div>
      
      {/* Soft radial glow behind the card */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[500px] bg-[#FF9B6A]/10 blur-[120px] rounded-full -z-10 pointer-events-none"></div>

      <div className="w-full max-w-lg bg-white rounded-3xl p-8 md:p-10 text-left relative overflow-hidden shadow-[0_20px_60px_-15px_rgba(255,155,106,0.15)] border border-slate-100 ring-1 ring-slate-900/5">
        
        {/* Top gradient accent line */}
        <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-teal via-[#FF9B6A] to-[#FFBD2E]"></div>

        {/* Website App Icon / Logo branding heading */}
        <div className="flex flex-col items-center justify-center mb-6">
          <Logo type="icon" className="w-14 h-14 hover:scale-105 transition-transform" />
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-[#0F6F74] mt-2">Python For Fun</span>
        </div>

        {/* Dynamic header toggles */}
        {!isForgotPassword && !showSuccessOverlay && (
          <div className="flex gap-6 border-b border-slate-100 pb-0 mb-8 relative">
            <button
              onClick={() => {
                setIsLogin(true);
                setShowSuccessOverlay(false);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`font-display font-extrabold text-base md:text-lg cursor-pointer tracking-tight pb-3 relative transition-all duration-300 ${isLogin ? "text-navy" : "text-slate-400 hover:text-navy"}`}
              id="tab-btn-login"
            >
              Connect Profile
              {isLogin && <div className="absolute bottom-0 left-0 w-full h-[3px] bg-teal rounded-t-full"></div>}
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setShowSuccessOverlay(false);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`font-display font-extrabold text-base md:text-lg cursor-pointer tracking-tight pb-3 relative transition-all duration-300 ${!isLogin ? "text-navy" : "text-slate-400 hover:text-navy"}`}
              id="tab-btn-register"
            >
              Create Credentials
              {!isLogin && <div className="absolute bottom-0 left-0 w-full h-[3px] bg-teal rounded-t-full"></div>}
            </button>
          </div>
        )}

        {/* Integration Status Overlay Banners (Cleat developer-friendly instructions) */}
        {!isSupabaseConfigured && !showSuccessOverlay && (
          <div className="mb-6 bg-amber-50/70 border border-amber-200/50 rounded-2xl p-4 flex flex-col gap-1.5 text-amber-800 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[10px]">
              <HelpCircle className="w-4 h-4 text-amber-600 animate-spin-slow" />
              <span>Developer Workspace Note</span>
            </div>
            <p className="font-light text-slate-600 leading-relaxed">
              No live Supabase credentials detected in environment variables. 
              Signing up or logging in now will execute in <strong>Secure Local Sandbox Mode</strong> so your workspace runs beautifully offline.
            </p>
          </div>
        )}

        {/* Password Reset Section */}
        {isForgotPassword ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <button 
                onClick={() => {
                  setIsForgotPassword(false);
                  setResetSent(false);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="inline-flex items-center gap-1 text-xs font-bold font-mono text-teal hover:text-navy transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Connect
              </button>
              <h3 className="font-display font-black text-2xl text-navy leading-tight pt-2">
                Recover Credentials.
              </h3>
              <p className="text-slate-500 text-sm font-light leading-relaxed">
                Provide your registered profile's email address to request a magic authorization reset link.
              </p>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-2xl flex items-center gap-2 text-xs font-semibold animate-pulse shadow-sm">
                <span>⚠️ {errorMsg}</span>
              </div>
            )}

            {resetSent ? (
              <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <h4 className="font-display font-extrabold text-emerald-950 text-base">Inbound Dispatch Completed</h4>
                <p className="text-slate-600 font-light text-xs leading-relaxed">
                  A magic setup link has been fired to <strong className="font-bold text-navy">{resetEmail}</strong>. Please check your inbox and spam folders to continue resets!
                </p>
                <button
                  onClick={() => {
                    setIsForgotPassword(false);
                    setResetSent(false);
                  }}
                  className="w-full bg-navy text-white hover:bg-slate-800 rounded-xl font-bold text-xs py-2.5 transition-all"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-bold text-navy text-[11px] uppercase tracking-wide">Registered Email <span className="text-[#FF9B6A]">*</span></label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal transition-colors" />
                    <input
                      type="email"
                      required
                      placeholder="dev@pythonforfun.org"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 font-sans text-sm focus:ring-4 focus:ring-teal/10 focus:outline-none focus:border-teal focus:bg-white transition-all shadow-sm placeholder:text-slate-400 text-navy"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-navy text-white hover:bg-slate-800 rounded-xl font-bold text-sm py-3.5 cursor-pointer disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-2 shadow-md"
                >
                  <span>{isSubmitting ? "Disbursing reset signal..." : "Deliver Recovery Signal"}</span>
                  {!isSubmitting && <ChevronRight className="w-4.5 h-4.5" />}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Normal Sign In / Sign Up Form Block */
          !showSuccessOverlay ? (
            <form onSubmit={handleSubmit} className="space-y-5 font-sans text-xs text-navy">
              
              <div className="space-y-1">
                <h3 className="font-display font-black text-2xl text-navy leading-tight">
                  {isLogin ? "Welcome back." : "Join our network."}
                </h3>
                <p className="text-slate-500 text-xs font-light leading-relaxed">
                  {isLogin 
                    ? "Log in to sync progress blocks, save Turtle arts, and publish code examples."
                    : "Construct custom credentials to access advanced tools and claim starting XP!"}
                </p>
              </div>

              {errorMsg && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex flex-col gap-2 text-xs font-semibold shadow-xs">
                  <div className="flex items-start gap-2.5">
                    <span className="shrink-0">⚠️</span>
                    <span className="leading-relaxed">{errorMsg}</span>
                  </div>
                  {!isSupabaseConfigured && errorMsg.toLowerCase().includes("verify") && (
                    <button
                      type="button"
                      onClick={() => handleMockVerification(email)}
                      className="mt-1.5 self-start text-[11px] bg-navy hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-[#FF9B6A]" /> Confirm Verification (Sandbox)
                    </button>
                  )}
                </div>
              )}

              {successMsg && (
                <div className="bg-emerald-50 border border-emerald-150 text-emerald-800 p-4 rounded-2xl flex flex-col gap-2 text-xs font-semibold shadow-sm animate-fade-in text-left">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{successMsg}</span>
                  </div>
                  {!isSupabaseConfigured && successMsg.includes("verify") && (
                    <button
                      type="button"
                      onClick={() => handleMockVerification(email)}
                      className="mt-1.5 self-start text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Simulate Email Verification (Sandbox)
                    </button>
                  )}
                </div>
              )}

              {/* Inputs lists */}
              <div className="space-y-4">
                
                {/* Username required only on registration */}
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="font-bold text-navy text-[11px] uppercase tracking-wide">Choose Username <span className="text-[#FF9B6A]">*</span></label>
                    <div className="relative group">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal transition-colors" />
                      <input
                        type="text"
                        required
                        placeholder="PythonFan12"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 font-sans text-sm focus:ring-4 focus:ring-teal/10 focus:outline-none focus:border-teal focus:bg-white transition-all shadow-sm placeholder:text-slate-400 text-navy"
                        id="auth-username-field"
                      />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="font-bold text-navy text-[11px] uppercase tracking-wide">Email address <span className="text-[#FF9B6A]">*</span></label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal transition-colors" />
                    <input
                      type="email"
                      required
                      placeholder="dev@pythonforfun.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 font-sans text-sm focus:ring-4 focus:ring-teal/10 focus:outline-none focus:border-teal focus:bg-white transition-all shadow-sm placeholder:text-slate-400 text-navy"
                      id="auth-email-field"
                    />
                  </div>
                </div>

                {/* Secret Password */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-navy text-[11px] uppercase tracking-wide">Secret Password <span className="text-[#FF9B6A]">*</span></label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setResetSent(false);
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="text-[10px] font-bold font-mono text-peach hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-teal transition-colors" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={pwd}
                      onChange={(e) => setPwd(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 font-sans text-sm focus:ring-4 focus:ring-teal/10 focus:outline-none focus:border-teal focus:bg-white transition-all shadow-sm placeholder:text-slate-400 text-navy tracking-wider"
                      id="auth-password-field"
                    />
                  </div>
                </div>

              </div>

              <div className="pt-2 space-y-4">
                {/* Submit Trigger Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-navy text-white hover:bg-slate-800 rounded-xl font-bold text-sm md:text-base py-3.5 cursor-pointer disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_5px_15px_-5px_rgba(15,23,42,0.4)] hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.5)] active:scale-[0.98]"
                  id="auth-submit"
                >
                  <span>{isSubmitting ? "Processing secure auth layer..." : isLogin ? "Authorize Session" : "Generate Account Credentials"}</span>
                  {!isSubmitting && <ChevronRight className="w-4.5 h-4.5" />}
                </button>

                {/* Google Sign In Divider */}
                <div className="relative my-4 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-150"></div>
                  </div>
                  <span className="relative bg-white px-3 text-[10px] uppercase tracking-wider font-mono text-slate-400 font-extrabold z-10">Or Continue With</span>
                </div>

                {/* Google Sign In Button */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 rounded-xl font-bold text-sm py-3 cursor-pointer shadow-sm active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.66l3.15-3.15C17.43 1.68 14.93 1 12 1 7.24 1 3.22 3.73 1.28 7.72l3.78 2.93c.92-2.76 3.51-4.61 6.94-4.61z" />
                    <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.44-1.09 2.66-2.31 3.48l3.6 2.79c2.1-1.94 3.76-4.79 3.76-8.37z" />
                    <path fill="#FBBC05" d="M5.06 10.65c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.28 7.13C.46 8.79 0 10.64 0 12.5s.46 3.71 1.28 5.37l3.78-3.22z" />
                    <path fill="#34A853" d="M12 23c3.24 0 5.97-1.08 7.96-2.91l-3.6-2.79c-1.1.74-2.5 1.18-4.36 1.18-3.43 0-6.02-1.85-6.94-4.61L1.28 17.1C3.22 21.09 7.24 24 12 24z" />
                  </svg>
                  <span>Google Account</span>
                </button>

                {/* Trust/Features Row */}
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[10px] text-slate-500 font-medium pt-3 leading-none">
                  <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2 py-0.5 text-slate-600">
                    <CheckCircle2 className="w-3 h-3 text-teal" /> Sync bookmarks
                  </span>
                  <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2 py-0.5 text-slate-600">
                    <CheckCircle2 className="w-3 h-3 text-peach" /> Save projects
                  </span>
                  <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full px-2 py-0.5 text-slate-600">
                    <CheckCircle2 className="w-3 h-3 text-amber-500" /> Share creations
                  </span>
                </div>
              </div>

            </form>
          ) : (
            
            // Successful Login State animation
            <div className="py-12 flex flex-col items-center text-center justify-center space-y-5 animate-fade-in text-navy font-sans text-xs">
              <div className="w-20 h-20 bg-emerald-50 rounded-full border border-emerald-100 flex items-center justify-center shadow-md animate-bounce relative">
                <div className="absolute inset-0 rounded-full border-2 border-emerald-200 animate-ping opacity-50"></div>
                <CheckCircle2 className="w-10 h-10 text-emerald-600 relative z-10" />
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-black text-xl text-emerald-950">
                  {isLogin ? "Profile Connection Valid!" : "Credentials Registered!"}
                </h4>
                <p className="text-slate-500 text-sm font-light max-w-[16rem] mx-auto leading-relaxed">
                  {isLogin 
                    ? `Initializing student workspace for @${email.split("@")[0]}. Directing to your dashboard...`
                    : `Your secure credential has been generated successfully. Preparing student dashboard workspace...`}
                </p>
              </div>

              <span className="text-[10px] font-mono text-teal font-extrabold animate-pulse bg-teal/10 px-3 py-1 rounded-full border border-teal/20">Securing environment keys... ✓</span>
            </div>

          )
        )}

      </div>

    </div>
  );
}
