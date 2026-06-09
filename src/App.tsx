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
import OnboardingPage from "./components/OnboardingPage";
import ProfilePage from "./components/ProfilePage";
import AdminModerationPage from "./components/AdminModerationPage";
import { useAuth } from "./components/AuthContext";
import { canModerate } from "./utils/permissions";
import { ShieldAlert } from "lucide-react";

import { 
  initialPythonCodes, 
  initialTurtleSamples, 
  initialBlogs, 
  initialProjects 
} from "./data/mockData";
import { supabaseService } from "./services/supabaseService";
import { UserSession, CommunitySubmission, PythonCodeExample, TurtleSample, BlogArticle, ProjectItem, PendingSubmission } from "./types";

export default function App() {
  
  const { currentUser, updateXP, signOut, signUp, syncBookmarks, isLoading, profileLoading } = useAuth();
  
  // 1. ROUTING STATE (Default to Home page)
  const [activePage, setActivePageRaw] = useState<string>("home");
  const [navKey, setNavKey] = useState<number>(0);
  
  const [defaultProjectId, setDefaultProjectId] = useState<string>("");
  const [defaultCodeId, setDefaultCodeId] = useState<string>("");
  const [defaultTurtleId, setDefaultTurtleId] = useState<string>("");
  const [defaultArticleId, setDefaultArticleId] = useState<string>("");
  const [loginRedirectTarget, setLoginRedirectTarget] = useState<string>("dashboard");

  const setActivePage = (page: string) => {
    if (page.startsWith("login:")) {
      const target = page.substring("login:".length);
      setLoginRedirectTarget(target);
      setActivePageRaw("login");
      setNavKey(Date.now());
      return;
    }
    if (page.includes(":")) {
      const [pageName, itemId] = page.split(":");
      setActivePageRaw(pageName);
      setNavKey(Date.now());
      setDefaultProjectId(pageName === "projects" ? itemId : "");
      setDefaultCodeId(pageName === "python" ? itemId : "");
      setDefaultTurtleId(pageName === "turtle" ? itemId : "");
      setDefaultArticleId(pageName === "blogs" ? itemId : "");
      setLoginRedirectTarget("dashboard");
      return;
    }

    setActivePageRaw(page);
    setNavKey(Date.now());
    setDefaultProjectId("");
    setDefaultCodeId("");
    setDefaultTurtleId("");
    setDefaultArticleId("");
    setLoginRedirectTarget("dashboard");
  };

  const handleDeepNavigate = (page: string, deepId: string) => {
    if (page === "projects") setDefaultProjectId(deepId);
    if (page === "python") setDefaultCodeId(deepId);
    if (page === "turtle") setDefaultTurtleId(deepId);
    if (page === "blogs") setDefaultArticleId(deepId);
    setActivePageRaw(page);
    setNavKey(Date.now());
  };

  const handleNavigateWithRedirect = (target: string) => {
    setLoginRedirectTarget(target);
    setActivePageRaw("login");
    setNavKey(Date.now());
  };

  // Automatically scroll to the top of the viewport whenever changing active pages
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage, navKey]);

  // Enforce onboarding flow for authenticated creators without profiles
  useEffect(() => {
    if (isLoading || profileLoading) return; // Wait until session/profile recovery finishes

    if (currentUser.isLoggedIn) {
      if (!currentUser.isOnboarded) {
        if (activePage !== "onboarding") {
          setActivePageRaw("onboarding");
        }
      } else {
        // Prevent onboarded users from being trapped on onboarding route/view
        if (activePage === "onboarding") {
          setActivePageRaw(loginRedirectTarget || "dashboard");
        }
      }
    } else {
      // Unauthenticated users cannot be on onboarding page
      if (activePage === "onboarding") {
        setActivePageRaw("login");
      }
    }
  }, [currentUser.isLoggedIn, currentUser.isOnboarded, activePage, isLoading, profileLoading, loginRedirectTarget]);

  // 2. DATA STATES (Direct React datasets initialized on runtime)
  const [pythonCodes, setPythonCodes] = useState<PythonCodeExample[]>([]);
  const [turtleSamples, setTurtleSamples] = useState<TurtleSample[]>([]);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [communitySubmissions, setCommunitySubmissions] = useState<CommunitySubmission[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<PendingSubmission[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const refreshPythonCodes = async () => {
    try {
      const dbCodes = await supabaseService.getPythonCodes();
      const filtered = dbCodes.filter(c => {
        if (!c.status) return true;
        
        // 1. Creators can access ALL of their own content
        if (currentUser.isLoggedIn && c.author_id === currentUser.id) {
          return true;
        }
        
        // 2. Public users can access ONLY published content
        if (c.status === "published") {
          return true;
        }

        // 3. Admin/mentor can access pending review items (to moderate them)
        if (c.status === "pending_review" && (currentUser.isAdmin || currentUser.role === "admin" || currentUser.role === "mentor")) {
          return true;
        }

        return false;
      });
      // Filter out duplicate IDs if any db code matches mock code ID
      const mockIds = new Set(initialPythonCodes.map(c => c.id));
      const filteredDb = filtered.filter(c => !mockIds.has(c.id));
      setPythonCodes([...filteredDb, ...initialPythonCodes]);
    } catch (e) {
      console.error("Error refreshing python codes from Supabase:", e);
      setPythonCodes(initialPythonCodes);
    }
  };

  useEffect(() => {
    refreshPythonCodes();
  }, [currentUser.isLoggedIn, currentUser.id]);

  // Initialize data with simulated fetching delay for skeleton display
  useEffect(() => {
    const fetchMockData = async () => {
      setIsDataLoading(true);
      await new Promise(r => setTimeout(r, 1500)); // Simulate latency
      
      const safeParse = (key: string, defaultValue: any) => {
        const item = localStorage.getItem(key);
        if (!item) return defaultValue;
        try {
          return JSON.parse(item);
        } catch {
          return defaultValue;
        }
      };

      await refreshPythonCodes();
      setTurtleSamples(safeParse("pff_turtle_samples", initialTurtleSamples));
      setBlogs(safeParse("pff_blog_articles", initialBlogs));
      setProjects(safeParse("pff_projects", initialProjects));
      setIsDataLoading(false);
    };
    fetchMockData();
  }, []);

  // Track if this is first load to synchronize localStorage if matching
  useEffect(() => {
    const savedSubmissions = localStorage.getItem("pff_comm_submissions");
    if (savedSubmissions) {
      try {
        setCommunitySubmissions(JSON.parse(savedSubmissions));
      } catch {
        // Safe fail
      }
    }

    const savedPending = localStorage.getItem("pff_pending_submissions");
    if (savedPending) {
      try {
        setPendingSubmissions(JSON.parse(savedPending));
      } catch {
        // Safe fail
      }
    }
  }, []);

  const saveUserSession = (session: UserSession, password?: string) => {
    signUp(session.email, session.username, session.role || (session.isAdmin ? "admin" : "student"), password);
  };

  // Safe Logout
  const handleLogout = () => {
    signOut();
    setActivePage("home");
  };

  // Safe login connection
  const handleLoginSuccess = (session: UserSession, password?: string) => {
    saveUserSession(session, password);
  };

  // Add Knowledge XP and award milestones
  const handleAddXP = (amount: number) => {
    if (!currentUser.isLoggedIn) return; // ignore guest accounts for XP levels
    updateXP(amount);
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

    syncBookmarks(updatedBookmarks);
  };

  // Append Upload submissions to the pending queue for admin review
  const handleAddSubmission = (sub: CommunitySubmission) => {
    // No-op because the main specialized handler will put the typed rich item into the approval queue.
  };

  const handleAddPythonCode = async (newCode: PythonCodeExample) => {
    if (currentUser.isLoggedIn && currentUser.id) {
      try {
        await supabaseService.createPythonCode(currentUser.id, {
          title: newCode.title,
          description: newCode.description,
          code: newCode.code,
          difficulty: newCode.difficulty,
          tags: newCode.tags,
          category: newCode.category || "General",
          status: newCode.status || "draft",
          outputProofText: newCode.outputProofText
        });
        await refreshPythonCodes();
      } catch (e) {
        console.error("Error persisting user Python code to Supabase:", e);
        savePendingLocal(newCode);
      }
    } else {
      savePendingLocal(newCode);
    }
  };

  const savePendingLocal = (newCode: PythonCodeExample) => {
    const newPending: PendingSubmission = {
      id: `pend-py-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "python",
      title: newCode.title,
      author: newCode.author,
      submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      data: newCode
    };
    const updated = [newPending, ...pendingSubmissions];
    setPendingSubmissions(updated);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(updated));
  };

  const handleDeletePythonCode = async (id: string) => {
    // 1. Try deleting from Supabase if logged in
    if (currentUser.isLoggedIn && currentUser.id) {
      try {
        await supabaseService.deletePythonCode(id, currentUser.id);
        await refreshPythonCodes();
        return;
      } catch (e) {
        console.error("Error deleting Python code from Supabase (falling back to legacy/local delete):", e);
      }
    }

    // 2. Local fallback delete
    const updated = pythonCodes.filter(item => item.id !== id);
    setPythonCodes(updated);
    localStorage.setItem("pff_python_codes", JSON.stringify(updated));

    // Also filter from community submissions
    const updatedComm = communitySubmissions.filter(item => item.id !== id);
    setCommunitySubmissions(updatedComm);
    localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
  };

  const handleUpdatePythonCode = async (id: string, updates: Partial<PythonCodeExample>) => {
    if (currentUser.isLoggedIn && currentUser.id) {
      try {
        await supabaseService.updatePythonCode(id, updates, currentUser.id);
        await refreshPythonCodes();
      } catch (e) {
        console.error("Error updating Python code in Supabase:", e);
      }
    }
  };

  const handleAddTurtleSample = (newTurtle: TurtleSample) => {
    const newPending: PendingSubmission = {
      id: `pend-turtle-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "turtle",
      title: newTurtle.title,
      author: newTurtle.author,
      submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      data: newTurtle
    };
    const updated = [newPending, ...pendingSubmissions];
    setPendingSubmissions(updated);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(updated));
  };

  const handleAddProject = (newProj: ProjectItem) => {
    const newPending: PendingSubmission = {
      id: `pend-project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "project",
      title: newProj.title,
      author: newProj.author,
      submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      data: newProj
    };
    const updated = [newPending, ...pendingSubmissions];
    setPendingSubmissions(updated);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(updated));
  };

  const handleAddBlog = (newBlog: BlogArticle) => {
    const newPending: PendingSubmission = {
      id: `pend-blog-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "blog",
      title: newBlog.title,
      author: newBlog.author,
      submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      data: newBlog
    };
    const updated = [newPending, ...pendingSubmissions];
    setPendingSubmissions(updated);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(updated));
  };

  // ADMIN MODERATION CONTROL HANDLERS
  const handleApproveSubmission = async (id: string, updatedData?: any) => {
    const toApprove = [
      ...pendingSubmissions,
      ...pythonCodes
        .filter(c => c.status === "pending_review")
        .map(c => ({
          id: c.id,
          type: "python" as const,
          title: c.title,
          author: c.author,
          submittedAt: new Date(c.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          data: c
        }))
    ].find(s => s.id === id);

    if (!toApprove) return;

    const finalData = { ...(updatedData || toApprove.data) };
    const type = toApprove.type;

    if (type === "python") {
      if (finalData.author_id) {
        try {
          await supabaseService.adminUpdatePythonCodeStatus(id, "published");
          await refreshPythonCodes();
        } catch (e) {
          console.error("Error approving Supabase code:", e);
        }
      } else {
        const updatedList = [finalData, ...pythonCodes];
        setPythonCodes(updatedList);
        localStorage.setItem("pff_python_codes", JSON.stringify(updatedList));

        const communitySub: CommunitySubmission = {
          id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          type: "python",
          title: finalData.title,
          description: finalData.description,
          code: finalData.code,
          tags: finalData.tags || [],
          author: finalData.author,
          difficulty: finalData.difficulty || "Beginner"
        };
        const updatedComm = [communitySub, ...communitySubmissions];
        setCommunitySubmissions(updatedComm);
        localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
      }
    } 
    else if (type === "turtle") {
      const updatedList = [finalData, ...turtleSamples];
      setTurtleSamples(updatedList);
      localStorage.setItem("pff_turtle_samples", JSON.stringify(updatedList));

      const communitySub: CommunitySubmission = {
        id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: "turtle",
        title: finalData.title,
        description: finalData.description,
        code: finalData.code,
        tags: finalData.tags || [],
        author: finalData.author,
        difficulty: finalData.difficulty || "Beginner"
      };
      const updatedComm = [communitySub, ...communitySubmissions];
      setCommunitySubmissions(updatedComm);
      localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
    } 
    else if (type === "project") {
      const updatedList = [finalData, ...projects];
      setProjects(updatedList);
      localStorage.setItem("pff_projects", JSON.stringify(updatedList));

      const communitySub: CommunitySubmission = {
        id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: "project",
        title: finalData.title,
        description: finalData.description || finalData.aimOfProject || "",
        code: finalData.sourceCode,
        tags: finalData.tags || [],
        author: finalData.author,
        difficulty: finalData.difficulty || "Beginner"
      };
      const updatedComm = [communitySub, ...communitySubmissions];
      setCommunitySubmissions(updatedComm);
      localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
    } 
    else if (type === "blog") {
      const updatedList = [finalData, ...blogs];
      setBlogs(updatedList);
      localStorage.setItem("pff_blog_articles", JSON.stringify(updatedList));
    }

    // Remove from the pending queue
    const remainingPending = pendingSubmissions.filter(s => s.id !== id);
    setPendingSubmissions(remainingPending);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(remainingPending));

    // Award standard XP to the author
    handleAddXP(30);
  };

  const handleRejectSubmission = async (id: string) => {
    const isDBCode = pythonCodes.some(c => c.id === id);
    if (isDBCode) {
      try {
        await supabaseService.adminUpdatePythonCodeStatus(id, "rejected");
        await refreshPythonCodes();
      } catch (e) {
        console.error("Error rejecting Supabase python code:", e);
      }
    }
    const remainingPending = pendingSubmissions.filter(s => s.id !== id);
    setPendingSubmissions(remainingPending);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(remainingPending));
  };

  const handleEditSubmissionInQueue = (id: string, updatedData: any) => {
    const updatedPending = pendingSubmissions.map(s => {
      if (s.id === id) {
        return {
          ...s,
          title: updatedData.title || s.title,
          data: updatedData
        };
      }
      return s;
    });
    setPendingSubmissions(updatedPending);
    localStorage.setItem("pff_pending_submissions", JSON.stringify(updatedPending));
  };



  const handleDeleteTurtleSample = (id: string) => {
    const updated = turtleSamples.filter(item => item.id !== id);
    setTurtleSamples(updated);
    localStorage.setItem("pff_turtle_samples", JSON.stringify(updated));

    // Also filter from community submissions
    const updatedComm = communitySubmissions.filter(item => item.id !== id);
    setCommunitySubmissions(updatedComm);
    localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
  };

  const handleDeleteProject = (id: string) => {
    const updated = projects.filter(item => item.id !== id);
    setProjects(updated);
    localStorage.setItem("pff_projects", JSON.stringify(updated));

    // Also filter from community submissions
    const updatedComm = communitySubmissions.filter(item => item.id !== id);
    setCommunitySubmissions(updatedComm);
    localStorage.setItem("pff_comm_submissions", JSON.stringify(updatedComm));
  };

  const handleDeleteBlog = (id: string) => {
    const updated = blogs.filter(item => item.id !== id);
    setBlogs(updated);
    localStorage.setItem("pff_blog_articles", JSON.stringify(updated));
  };

  // Handle active navigation views splits
  const renderActiveView = () => {
    const dbPendingPythonCodes: PendingSubmission[] = pythonCodes
      .filter(c => c.status === "pending_review")
      .map(c => ({
        id: c.id,
        type: "python" as const,
        title: c.title,
        author: c.author,
        submittedAt: new Date(c.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        data: c
      }));

    const allPendingSubmissionsForAdmin = [
      ...pendingSubmissions.filter(s => s.type !== "python" || !pythonCodes.some(c => c.id === s.id)),
      ...dbPendingPythonCodes
    ];

    switch (activePage) {
      case "home":
        return (
          <HomePage
            onNavigate={setActivePage}
            onDeepNavigate={handleDeepNavigate}
            onNavigateWithRedirect={handleNavigateWithRedirect}
            featuredCodes={pythonCodes}
            featuredTurtles={turtleSamples}
            featuredProjects={projects}
            communitySubmissions={communitySubmissions}
            blogs={blogs}
            currentUser={currentUser}
            onBookmark={handleBookmarkCode}
            isLoading={isDataLoading}
          />
        );
      case "python":
        return (
          <PythonCodesPage
            key={navKey}
            initialCodes={pythonCodes}
            communitySubmissions={communitySubmissions}
            currentUser={currentUser}
            onAddXP={handleAddXP}
            onBookmark={handleBookmarkCode}
            setActivePage={setActivePage}
            defaultCodeId={defaultCodeId}
            onClearDefault={() => setDefaultCodeId("")}
            isLoading={isDataLoading}
          />
        );
      case "turtle":
        return (
          <TurtleCodesPage
            key={navKey}
            initialTurtles={turtleSamples}
            communitySubmissions={communitySubmissions}
            currentUser={currentUser}
            onAddXP={handleAddXP}
            onBookmark={handleBookmarkCode}
            setActivePage={setActivePage}
            defaultTurtleId={defaultTurtleId}
            onClearDefault={() => setDefaultTurtleId("")}
            isLoading={isDataLoading}
          />
        );
      case "projects":
        return (
          <ProjectsPage
            key={navKey} 
            initialProjects={projects} 
            currentUser={currentUser}
            onBookmark={handleBookmarkCode}
            setActivePage={setActivePage}
            navKey={navKey}
            defaultProjectId={defaultProjectId}
            onClearDefault={() => setDefaultProjectId("")}
            isLoading={isDataLoading}
          />
        );
      case "blogs":
        return (
          <BlogsPage
            key={navKey} 
            initialArticles={blogs} 
            currentUser={currentUser} 
            setActivePage={setActivePage} 
            defaultArticleId={defaultArticleId}
            onClearDefault={() => setDefaultArticleId("")}
            isLoading={isDataLoading}
          />
        );
      case "contact":
        return <ContactPage setActivePage={setActivePage} />;
      case "onboarding":
        return (
          <OnboardingPage
            onOnboardingComplete={() => {
              setActivePage(loginRedirectTarget || "dashboard");
              setLoginRedirectTarget("dashboard");
            }}
          />
        );
      case "login":
        return (
          <LoginRegisterPage
            onLoginSuccess={handleLoginSuccess}
            setActivePage={setActivePage}
            redirectTo={loginRedirectTarget}
          />
        );
      case "dashboard":
        return (
          <DashboardPage
            currentUser={currentUser}
            allCodes={pythonCodes}
            allTurtles={turtleSamples}
            allProjects={projects}
            allBlogs={blogs}
            communitySubmissions={communitySubmissions}
            pendingSubmissions={allPendingSubmissionsForAdmin}
            setActivePage={setActivePage}
            onDeletePythonCode={handleDeletePythonCode}
            onUpdatePythonCode={handleUpdatePythonCode}
          />
        );
      case "upload":
        return (
          <UploadPage
            currentUser={currentUser}
            onAddSubmission={handleAddSubmission}
            onAddPythonCode={handleAddPythonCode}
            onAddTurtleSample={handleAddTurtleSample}
            onAddProject={handleAddProject}
            onAddBlog={handleAddBlog}
            onUpdatePythonCode={handleUpdatePythonCode}
            onDeletePythonCode={handleDeletePythonCode}
            refreshPythonCodes={refreshPythonCodes}
            setActivePage={setActivePage}
          />
        );
      case "admin-moderation":
        if (!canModerate(currentUser)) {
          return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 text-center select-none font-sans">
              <div className="max-w-md space-y-4 bg-white border border-slate-200/80 shadow-sm p-8 rounded-3xl">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6 text-rose-500" />
                </div>
                <h3 className="font-display font-extrabold text-lg text-navy">Access Restricted</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The Administration Board and Content Moderation Desk require mentor or administrator session credentials.
                </p>
                <button
                  onClick={() => setActivePage("login")}
                  className="bg-navy hover:bg-slate-800 text-white font-semibold text-xs py-2.5 px-6 rounded-xl cursor-pointer transition shadow-sm outline-none"
                >
                  Connect Profile
                </button>
              </div>
            </div>
          );
        }
        return (
          <AdminModerationPage
            pendingSubmissions={allPendingSubmissionsForAdmin}
            currentUser={currentUser}
            onApproveSub={handleApproveSubmission}
            onRejectSub={handleRejectSubmission}
            onEditSubInQueue={handleEditSubmissionInQueue}
            setActivePage={setActivePage}
            pythonCodes={pythonCodes}
            turtleSamples={turtleSamples}
            projects={projects}
            blogs={blogs}
            onDeletePythonCode={handleDeletePythonCode}
            onDeleteTurtleSample={handleDeleteTurtleSample}
            onDeleteProject={handleDeleteProject}
            onDeleteBlog={handleDeleteBlog}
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
            isLoading={isDataLoading}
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
