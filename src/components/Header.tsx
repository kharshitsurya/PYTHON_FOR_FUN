import { Terminal, Menu, X, User, LogOut, Sparkles, BookOpen, Compass, Code2, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { UserSession } from "../types";
import Logo from "./Logo";

interface HeaderProps {
  activePage: string;
  setActivePage: (page: string) => void;
  currentUser: UserSession;
  handleLogout: () => void;
}

export default function Header({ activePage, setActivePage, currentUser, handleLogout }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: "home", label: "Home", icon: Compass },
    { id: "python", label: "Python Codes", icon: Code2 },
    { id: "turtle", label: "Turtle Art", icon: Terminal },
    { id: "projects", label: "Projects", icon: Sparkles },
    { id: "blogs", label: "Blogs", icon: BookOpen },
    { id: "contact", label: "Contact Us", icon: Phone },
  ];

  const navigateTo = (pageId: string) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-100 px-4 md:px-8 py-4 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo Section */}
        <button 
          onClick={() => {
            if (!currentUser.isLoggedIn || currentUser.isOnboarded) {
              navigateTo("home");
            }
          }}
          disabled={currentUser.isLoggedIn && !currentUser.isOnboarded}
          className="flex items-center hover:scale-[1.02] transform transition cursor-pointer disabled:cursor-default disabled:hover:scale-100"
          id="nav-logo"
        >
          <Logo type="full" className="w-[170px] sm:w-[190px] h-[44px]" />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {(!currentUser.isLoggedIn || currentUser.isOnboarded) && menuItems.map((item) => {
            if (item.id === "contact") return null; // handle separately or as secondary
            const isActive = activePage === item.id;
            const ItemIcon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#5F8F97]/10 text-[#5F8F97] shadow-sm"
                    : "text-slate-500 hover:text-[#0F172A] hover:bg-slate-50"
                }`}
                id={`nav-${item.id}`}
              >
                <ItemIcon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
          {(!currentUser.isLoggedIn || currentUser.isOnboarded) && (
            <button
              onClick={() => navigateTo("contact")}
              className={`px-4 py-2 text-sm font-semibold rounded-xl border transition-all duration-250 cursor-pointer ${
                activePage === "contact"
                  ? "bg-[#FF9B6A] text-white border-transparent shadow-lg shadow-[#FF9B6A]/20"
                  : "bg-white border-slate-100 hover:border-[#5F8F97] text-slate-600 hover:text-navy"
              }`}
              id="nav-contact"
            >
              Contact
            </button>
          )}
        </nav>

        {/* Action Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {currentUser.isLoggedIn ? (
            currentUser.isOnboarded ? (
              <div className="flex items-center gap-3">
                {/* XP Pill */}
                <div 
                  className="bg-amber-50 border border-amber-200 px-3 py-1 rounded-full flex items-center gap-1.5 text-xs font-semibold text-amber-700 shadow-sm"
                  title="Your accumulated Knowledge XP!"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{currentUser.xp} XP</span>
                </div>
                
                {/* Dashboard & Save Buttons */}
                <button
                  onClick={() => navigateTo("dashboard")}
                  className={`sketch-button-secondary py-1.5 px-3.5 text-sm flex items-center gap-2 ${
                    activePage === "dashboard" ? "bg-[#FF9B6A]/10 text-[#FF9B6A] border-[#FF9B6A]/20" : "bg-white border-slate-200"
                  }`}
                  id="header-dash-btn"
                >
                  <User className="w-4 h-4" />
                  <span>Hi, {currentUser.username}</span>
                </button>

                {currentUser.isAdmin && (
                  <button
                    onClick={() => navigateTo("admin-moderation")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all cursor-pointer border flex items-center gap-1.5 shadow-sm hover:scale-[1.01] ${
                      activePage === "admin-moderation"
                        ? "bg-amber-500 border-amber-600 text-white"
                        : "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                    }`}
                    id="header-admin-btn"
                    title="Review student code submissions"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-500" />
                    <span>Review Queue</span>
                  </button>
                )}

                <button
                  onClick={() => navigateTo("upload")}
                  className="sketch-button-primary py-1.5 px-3.5 text-sm"
                  id="header-upload-btn"
                >
                  <span>Upload</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="p-2.5 border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-100 rounded-xl text-rose-600 transition-all cursor-pointer shadow-sm"
                  title="Log out of session"
                  id="header-logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-400 font-mono italic animate-pulse">Setting up creator profile...</span>
                <button
                  onClick={handleLogout}
                  className="border border-rose-200 hover:border-rose-300 hover:bg-rose-50 text-rose-600 text-xs py-1.5 px-3 rounded-xl flex items-center gap-1 cursor-pointer transition shadow-sm"
                  title="Cancel and log out"
                  id="header-logout-btn"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            )
          ) : (
            <button
              onClick={() => navigateTo("login")}
              className="sketch-button-primary text-sm py-1.5 px-4"
              id="header-login-btn"
            >
              <User className="w-4 h-4" />
              Connect Profile
            </button>
          )}
        </div>

        {/* Mobile Menu Actions */}
        <div className="flex lg:hidden items-center gap-2">
          {currentUser.isLoggedIn && currentUser.isOnboarded && (
            <div className="bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 text-[11px] font-semibold text-amber-700 mr-1">
              <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{currentUser.xp} XP</span>
            </div>
          )}
          {(!currentUser.isLoggedIn || currentUser.isOnboarded) ? (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border border-slate-200 rounded-xl bg-white text-[#0F172A] hover:bg-slate-50 cursor-pointer shadow-sm transition"
              id="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          ) : (
            <button
              onClick={handleLogout}
              className="border border-rose-200 text-rose-600 text-xs py-1.5 px-2.5 rounded-xl flex items-center gap-1 cursor-pointer transition"
              id="mobile-logout-only"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          )}
        </div>

      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-[calc(100%+1px)] left-0 w-full bg-white border-b border-slate-100 p-6 shadow-xl z-40 transform transition duration-200">
          <div className="flex flex-col gap-3">
            {menuItems.map((item) => {
              const isActive = activePage === item.id;
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl text-left font-bold border transition ${
                    isActive
                      ? "bg-[#5F8F97]/10 text-[#5F8F97] border-[#5F8F97]/20"
                      : "border-transparent text-slate-600 hover:bg-slate-50"
                  }`}
                  id={`mobile-nav-${item.id}`}
                >
                  <ItemIcon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
            
            <hr className="border-slate-100 my-1" />

            {/* Profile Action for Mobile */}
            {currentUser.isLoggedIn ? (
              <div className="flex flex-col gap-2.5 mt-2">
                <button
                  onClick={() => navigateTo("dashboard")}
                  className={`flex items-center gap-3 p-3 rounded-xl text-left font-bold border transition ${
                    activePage === "dashboard" ? "bg-[#FF9B6A]/10 text-[#FF9B6A] border-[#FF9B6A]/20" : "border-slate-200 bg-white text-slate-700"
                  }`}
                  id="mobile-nav-dash"
                >
                  <User className="w-5 h-5" />
                  Hi, {currentUser.username} (Dashboard)
                </button>
                {currentUser.isAdmin && (
                  <button
                    onClick={() => navigateTo("admin-moderation")}
                    className={`flex items-center gap-3 p-3 rounded-xl text-left font-bold border transition ${
                      activePage === "admin-moderation" ? "bg-amber-500 text-white border-amber-600 animate-pulse" : "bg-amber-50 border-amber-200 text-amber-800"
                    }`}
                    id="mobile-nav-admin"
                  >
                    <ShieldCheck className="w-5 h-5 text-amber-600" />
                    <span>Admin Review Queue</span>
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => navigateTo("upload")}
                    className="sketch-button-teal text-center justify-center p-3 text-sm font-bold"
                    id="mobile-nav-upload"
                  >
                    Upload Codes
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="border border-rose-200 rounded-xl p-3 text-center text-sm font-bold text-rose-600 bg-white hover:bg-rose-50"
                    id="mobile-nav-logout"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => navigateTo("login")}
                className="sketch-button-primary text-center justify-center p-3.5 text-base"
                id="mobile-nav-login"
              >
                <User className="w-5 h-5" />
                Connect Profile
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
