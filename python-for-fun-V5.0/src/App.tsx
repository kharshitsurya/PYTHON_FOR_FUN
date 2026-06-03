import { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./components/HomePage";
import PythonCodesPage from "./components/PythonCodesPage";
import TurtleCodesPage from "./components/TurtleCodesPage";
import BlogsPage from "./components/BlogsPage";
import ProjectsPage from "./components/ProjectsPage";
import ContactPage from "./components/ContactPage";
import LoginRegisterPage from "./components/LoginRegisterPage";
import DashboardPage from "./components/DashboardPage";
import UploadPage from "./components/UploadPage";
import ProfilePage from "./components/ProfilePage";

import { 
  initialPythonCodes, 
  initialTurtleSamples, 
  initialBlogs, 
  initialProjects 
} from "./data/mockData";
import { UserSession, CommunitySubmission } from "./types";

export default function App() {
  
  // 1. ROUTING STATE (Default to Home page)
  const [activePage, setActivePage] = useState<string>("home");

  // Automatically scroll to the top of the viewport whenever changing active pages
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  // 2. DATA STATES (Direct React datasets initialized on runtime)
  const [pythonCodes, setPythonCodes] = useState(initialPythonCodes);
  const [turtleSamples, setTurtleSamples] = useState(initialTurtleSamples);
  const [blogs, setBlogs] = useState(initialBlogs);
  const [projects, setProjects] = useState(initialProjects);
  const [communitySubmissions, setCommunitySubmissions] = useState<CommunitySubmission[]>([]);

  // 3. USER SESSION LOGINS STATE (Mocked persistent credentials using local storage)
  const [currentUser, setCurrentUser] = useState<UserSession>({
    username: "Guest",
    email: "guest@pythonforfun.org",
    isLoggedIn: false,
    xp: 0,
    unlockedRoadmap: ["01"],
    bookmarkedIds: []
  });

  // Track if this is first load to synchronize localStorage if matching
  useEffect(() => {
    const savedUser = localStorage.getItem("pff_user_session");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        // Safe fail
      }
    }

    const savedSubmissions = localStorage.getItem("pff_comm_submissions");
    if (savedSubmissions) {
      try {
        setCommunitySubmissions(JSON.parse(savedSubmissions));
      } catch {
        // Safe fail
      }
    }
  }, []);

  // Helper session saves
  const saveUserSession = (session: UserSession) => {
    setCurrentUser(session);
    localStorage.setItem("pff_user_session", JSON.stringify(session));
  };

  // Safe Logout
  const handleLogout = () => {
    const resetUser: UserSession = {
      username: "Guest",
      email: "guest@pythonforfun.org",
      isLoggedIn: false,
      xp: 0,
      unlockedRoadmap: ["01"],
      bookmarkedIds: []
    };
    setCurrentUser(resetUser);
    localStorage.removeItem("pff_user_session");
    setActivePage("home");
  };

  // Safe login connection
  const handleLoginSuccess = (session: UserSession) => {
    saveUserSession(session);
  };

  // Add Knowledge XP and award milestones
  const handleAddXP = (amount: number) => {
    if (!currentUser.isLoggedIn) return; // ignore guest accounts for XP levels

    const updatedUser = {
      ...currentUser,
      xp: currentUser.xp + amount,
    };
    
    // Unlock next milestone stages if XP criteria met!
    if (updatedUser.xp >= 150 && !updatedUser.unlockedRoadmap.includes("03")) {
      updatedUser.unlockedRoadmap.push("03");
    }
    
    saveUserSession(updatedUser);
  };

  // Bookmark toggler
  const handleBookmarkCode = (id: string) => {
    if (!currentUser.isLoggedIn) {
      setActivePage("login"); // prompt Login before saving
      return;
    }

    let updatedBookmarks = [...currentUser.bookmarkedIds];
    if (updatedBookmarks.includes(id)) {
      updatedBookmarks = updatedBookmarks.filter(item => item !== id);
    } else {
      updatedBookmarks.push(id);
    }

    const updatedUser = {
      ...currentUser,
      bookmarkedIds: updatedBookmarks
    };
    saveUserSession(updatedUser);
  };

  // Append Upload submissions immediately to live lists
  const handleAddSubmission = (sub: CommunitySubmission) => {
    const updatedList = [sub, ...communitySubmissions];
    setCommunitySubmissions(updatedList);
    localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedList));
    
    // Award XP to the student for publishing creative scripts!
    handleAddXP(30);
  };

  // Handle active navigation views splits
  const renderActiveView = () => {
    switch (activePage) {
      case "home":
        return (
          <HomePage
            onNavigate={setActivePage}
            featuredCodes={pythonCodes}
            featuredTurtles={turtleSamples}
            featuredProjects={projects}
            communitySubmissions={communitySubmissions}
            blogs={blogs}
          />
        );
      case "python":
        return (
          <PythonCodesPage
            initialCodes={pythonCodes}
            communitySubmissions={communitySubmissions}
            currentUser={currentUser}
            onAddXP={handleAddXP}
            onBookmark={handleBookmarkCode}
              setActivePage={setActivePage}
            />
        );
      case "turtle":
        return (
          <TurtleCodesPage
            initialTurtles={turtleSamples}
            communitySubmissions={communitySubmissions}
            currentUser={currentUser}
            onAddXP={handleAddXP}
          />
        );
      case "projects":
        return <ProjectsPage initialProjects={projects} />;
      case "blogs":
        return <BlogsPage initialArticles={blogs} currentUser={currentUser} setActivePage={setActivePage} />;
      case "contact":
        return <ContactPage setActivePage={setActivePage} />;
      case "login":
        return (
          <LoginRegisterPage
            onLoginSuccess={handleLoginSuccess}
            setActivePage={setActivePage}
          />
        );
      case "dashboard":
        return (
          <DashboardPage
            currentUser={currentUser}
            allCodes={pythonCodes}
            allTurtles={turtleSamples}
            communitySubmissions={communitySubmissions}
            setActivePage={setActivePage}
          />
        );
      case "upload":
        return (
          <UploadPage
            currentUser={currentUser}
            onAddSubmission={handleAddSubmission}
            setActivePage={setActivePage}
          />
        );
      default:
        if (activePage.startsWith("profile/")) {
            const author = activePage.split("/")[1];
            return (
                <ProfilePage 
                    author={author}
                    pythonCodes={pythonCodes}
                    communitySubmissions={communitySubmissions}
                    onNavigate={setActivePage}
                />
            );
        }
        return (
          <HomePage
            onNavigate={setActivePage}
            featuredCodes={pythonCodes}
            featuredTurtles={turtleSamples}
            featuredProjects={projects}
            communitySubmissions={communitySubmissions}
            blogs={blogs}
          />
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-light text-navy relative" id="app-root-container">
      
      {/* 1. Global Navigation Bar */}
      <Header
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        handleLogout={handleLogout}
      />

      {/* 2. Primary Educational Content Body */}
      <main className="flex-grow">
        {renderActiveView()}
      </main>

      {/* 3. Global Information Footer */}
      <Footer setActivePage={setActivePage} />

    </div>
  );
}
