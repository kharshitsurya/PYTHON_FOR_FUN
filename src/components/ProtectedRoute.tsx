import { ReactNode, useEffect } from "react";
import { useAuth } from "./AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  fallbackPage?: string;
  allowedRoles?: ("student" | "mentor" | "admin")[];
  onRedirect?: (page: string) => void;
}

export default function ProtectedRoute({ 
  children, 
  fallbackPage = "login", 
  allowedRoles,
  onRedirect 
}: ProtectedRouteProps) {
  const { currentUser, isLoading, profileLoading } = useAuth();

  const isAnyLoading = isLoading || profileLoading;

  useEffect(() => {
    if (!isAnyLoading && !currentUser.isLoggedIn && onRedirect) {
      onRedirect(fallbackPage);
    } else if (!isAnyLoading && currentUser.isLoggedIn && !currentUser.isOnboarded && onRedirect) {
      onRedirect("onboarding");
    }
  }, [isAnyLoading, currentUser.isLoggedIn, currentUser.isOnboarded, fallbackPage, onRedirect]);

  if (isAnyLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-[#0F6F74] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-mono text-slate-500 animate-pulse">Consulting authentication states...</p>
      </div>
    );
  }

  // Return nothing if not authenticated or not onboarded, redirect effect handles page transition
  if (!currentUser.isLoggedIn || !currentUser.isOnboarded) {
    return null;
  }

  // Role permissions audit checks
  if (allowedRoles && currentUser.role && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto space-y-4 font-sans">
        <div className="w-16 h-16 bg-red-50 text-red-650 rounded-2xl border border-red-100 flex items-center justify-center text-2xl font-bold">
          ⚠️
        </div>
        <h3 className="text-lg font-black font-display text-navy tracking-tight">Privileged Block Access</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          The requested section is reserved for verified <strong className="font-semibold text-navy">{allowedRoles.join(" / ")}</strong> credentials only. 
          Your account index <span className="font-semibold text-teal">@{currentUser.username}</span> is registered as <strong className="font-semibold text-peach">{currentUser.role}</strong> status.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
