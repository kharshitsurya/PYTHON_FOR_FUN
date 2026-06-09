import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldCheck, 
  Trash2, 
  Check, 
  Edit3, 
  X, 
  Search, 
  Filter, 
  Terminal, 
  Palette, 
  Cpu, 
  BookOpen, 
  Calendar, 
  User, 
  CheckCircle,
  Eye, 
  Code, 
  AlertCircle,
  Clock,
  ArrowRight,
  Paperclip,
  FileText,
  File,
  SlidersHorizontal,
  History,
  ArchiveRestore
} from "lucide-react";
import { PendingSubmission, UserSession, DifficultyLevel, PythonCodeExample, TurtleSample, BlogArticle, ProjectItem } from "../types";
import { renderTiptapContent } from "./TipTapBlogEditor";
import { sanitizeHtml } from "../utils/sanitize";
import { ErrorBoundary } from "./ErrorBoundary";
import { SubmissionCard, getTypeIcon, getTypeStyle } from "./moderation/SubmissionCard";
import { AuditHistoryTable } from "./moderation/AuditHistoryTable";
import { LiveContentTable } from "./moderation/LiveContentTable";
import { AuditHistoryRecord } from "../types/moderation";

interface AdminModerationPageProps {
  pendingSubmissions: PendingSubmission[];
  currentUser: UserSession;
  onApproveSub: (id: string, updatedData?: any) => void;
  onRejectSub: (id: string) => void;
  onEditSubInQueue: (id: string, updatedData: any) => void;
  setActivePage: (p: string) => void;
  pythonCodes: PythonCodeExample[];
  turtleSamples: TurtleSample[];
  projects: ProjectItem[];
  blogs: BlogArticle[];
  onDeletePythonCode: (id: string) => void;
  onDeleteTurtleSample: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onDeleteBlog: (id: string) => void;
}

export default function AdminModerationPage({
  pendingSubmissions,
  currentUser,
  onApproveSub,
  onRejectSub,
  onEditSubInQueue,
  setActivePage,
  pythonCodes,
  turtleSamples,
  projects,
  blogs,
  onDeletePythonCode,
  onDeleteTurtleSample,
  onDeleteProject,
  onDeleteBlog
}: AdminModerationPageProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"pending" | "history" | "live">("pending");

  // Selection states
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [subIdToReject, setSubIdToReject] = useState<string | null>(null);

  // Live Content Management States
  const [liveSearchTerm, setLiveSearchTerm] = useState("");
  const [liveTypeFilter, setLiveTypeFilter] = useState<"all" | "python" | "turtle" | "project" | "blog">("all");
  const [selectedLiveId, setSelectedLiveId] = useState<string | null>(null);
  const [selectedLiveType, setSelectedLiveType] = useState<"python" | "turtle" | "project" | "blog" | null>(null);
  const [liveIdToDelete, setLiveIdToDelete] = useState<string | null>(null);
  const [liveTypeToDelete, setLiveTypeToDelete] = useState<"python" | "turtle" | "project" | "blog" | null>(null);

  // Filters & Sorting for Pending Queue
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "python" | "turtle" | "project" | "blog">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | DifficultyLevel>("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "title-asc" | "title-desc">("date-desc");

  // Filters & Sorting for Audit History Table
  const [historySearchTerm, setHistorySearchTerm] = useState("");
  const [historyTypeFilter, setHistoryTypeFilter] = useState<"all" | "python" | "turtle" | "project" | "blog">("all");
  const [historyDecisionFilter, setHistoryDecisionFilter] = useState<"all" | "Approved" | "Rejected">("all");

  // Edit states for Pending Submission Queue
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editDifficulty, setEditDifficulty] = useState<DifficultyLevel>("Beginner");
  const [editCategory, setEditCategory] = useState("");
  const [editTagsRaw, setEditTagsRaw] = useState("");

  // Interactive Live Previews Workbook Tab Select
  const [previewWorkbookTab, setPreviewWorkbookTab] = useState<"aim" | "assets" | "walkthrough" | "documents" | "preview">("aim");

  // Persisted Audit History
  const [auditHistory, setAuditHistory] = useState<AuditHistoryRecord[]>(() => {
    const stored = localStorage.getItem("pff_audit_history");
    return stored ? JSON.parse(stored) : [];
  });

  // Merge live collections for deletion dashboard
  const combinedLiveItems = [
    ...(pythonCodes || []).map(item => ({
      id: item.id,
      title: item.title,
      type: "python" as const,
      author: item.author,
      difficulty: item.difficulty,
      details: item.description,
      category: item.category || "General",
      item
    })),
    ...(turtleSamples || []).map(item => ({
      id: item.id,
      title: item.title,
      type: "turtle" as const,
      author: item.author,
      difficulty: item.difficulty,
      details: item.description,
      category: item.category || "Canvas Art",
      item
    })),
    ...(projects || []).map(item => ({
      id: item.id,
      title: item.title,
      type: "project" as const,
      author: item.author,
      difficulty: item.difficulty,
      details: item.description,
      category: item.category || "Interactive App",
      item
    })),
    ...(blogs || []).map(item => ({
      id: item.id,
      title: item.title,
      type: "blog" as const,
      author: item.author,
      difficulty: item.difficulty || "Beginner",
      details: item.excerpt || "",
      category: item.category || "Blog Post",
      item
    })),
  ];

  const filteredLiveItems = combinedLiveItems.filter(item => {
    const q = liveSearchTerm.toLowerCase();
    const matchesSearch = item.title.toLowerCase().includes(q) || 
                          item.author.toLowerCase().includes(q) ||
                          item.category.toLowerCase().includes(q) ||
                          item.id.toLowerCase().includes(q);
    const matchesType = liveTypeFilter === "all" || item.type === liveTypeFilter;
    return matchesSearch && matchesType;
  });

  const selectedLiveItemInfo = combinedLiveItems.find(i => i.id === selectedLiveId && i.type === selectedLiveType) || null;

  const confirmDeleteLiveItem = () => {
    if (!liveIdToDelete || !liveTypeToDelete) return;

    const itemToDelete = combinedLiveItems.find(i => i.id === liveIdToDelete && i.type === liveTypeToDelete);
    const itemTitle = itemToDelete ? itemToDelete.title : liveIdToDelete;

    if (liveTypeToDelete === "python") {
      onDeletePythonCode(liveIdToDelete);
    } else if (liveTypeToDelete === "turtle") {
      onDeleteTurtleSample(liveIdToDelete);
    } else if (liveTypeToDelete === "project") {
      onDeleteProject(liveIdToDelete);
    } else if (liveTypeToDelete === "blog") {
      onDeleteBlog(liveIdToDelete);
    }

    // Trigger toast & clear selection/modals
    triggerToast(`Successfully permanently deleted published ${liveTypeToDelete} post: "${itemTitle}"`);
    if (selectedLiveId === liveIdToDelete && selectedLiveType === liveTypeToDelete) {
      setSelectedLiveId(null);
      setSelectedLiveType(null);
    }
    setLiveIdToDelete(null);
    setLiveTypeToDelete(null);
  };

  // Guard for unauthorized access
  if (!currentUser.isLoggedIn || !currentUser.isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 min-h-[calc(100vh-10rem)] flex items-center justify-center">
        <div className="relative w-full max-w-lg bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-xl text-center space-y-6">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500 rounded-t-3xl"></div>
          
          <div className="w-16 h-16 bg-red-50 rounded-full border border-red-100 flex items-center justify-center mx-auto shadow-sm">
            <X className="w-8 h-8 text-red-600" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Access Denied
            </h2>
            <p className="text-slate-500 text-xs leading-relaxed font-light">
              This terminal is strictly designated for administrator moderation reviews. Connect with administrative credentials to access moderation services.
            </p>
          </div>

          <button
            onClick={() => setActivePage("home")}
            className="inline-flex items-center gap-1.5 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl tracking-tight transition shadow-sm cursor-pointer border-none outline-none"
          >
            <span>Return to Playground</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const selectedSub = pendingSubmissions.find(s => s.id === selectedSubId);
  const selectedHistory = auditHistory.find(h => h.id === selectedHistoryId);

  // Edit panels initialization
  const startEditing = (sub: PendingSubmission) => {
    setEditTitle(sub.title);
    setEditDescription(sub.data.description || sub.data.aimOfProject || sub.data.excerpt || "");
    setEditCode(sub.data.code || sub.data.sourceCode || sub.data.content || "");
    setEditDifficulty(sub.data.difficulty || "Beginner");
    setEditCategory(sub.data.category || "");
    setEditTagsRaw(sub.data.tags ? sub.data.tags.join(", ") : "");
    setIsEditing(true);
  };

  const saveEdits = () => {
    if (!selectedSubId || !selectedSub) return;

    const tagsArray = editTagsRaw
      .split(",")
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const updatedData = {
      ...selectedSub.data,
      title: editTitle.trim(),
      difficulty: editDifficulty,
      tags: tagsArray,
    };

    if (selectedSub.type === "python" || selectedSub.type === "turtle") {
      updatedData.description = editDescription.trim();
      updatedData.code = editCode.trim();
      updatedData.category = editCategory.trim();
    } else if (selectedSub.type === "project") {
      updatedData.aimOfProject = editDescription.trim();
      updatedData.sourceCode = editCode.trim();
      updatedData.category = editCategory.trim();
    } else if (selectedSub.type === "blog") {
      updatedData.excerpt = editDescription.substring(0, 150);
      updatedData.content = editCode.trim();
      updatedData.category = editCategory.trim();
    }

    onEditSubInQueue(selectedSubId, updatedData);
    setIsEditing(false);
    triggerToast("Submission updated in queue successfully!");
  };

  // Live decision approvals logger
  const handleApprove = (id: string) => {
    const target = pendingSubmissions.find(s => s.id === id);
    if (target) {
      const record: AuditHistoryRecord = {
        id: `${target.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: target.title,
        type: target.type,
        author: target.author,
        submittedAt: target.submittedAt,
        decision: "Approved",
        decidedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " + new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        actedBy: currentUser.username,
        data: target.data
      };
      const updatedHistory = [record, ...auditHistory];
      setAuditHistory(updatedHistory);
      localStorage.setItem("pff_audit_history", JSON.stringify(updatedHistory));
    }

    onApproveSub(id);
    setSelectedSubId(null);
    setIsEditing(false);
    triggerToast("Submission approved and published live!");
  };

  const handleReject = (id: string) => {
    setSubIdToReject(id);
  };

  // Live decision rejection logger
  const confirmReject = () => {
    if (!subIdToReject) return;
    const target = pendingSubmissions.find(s => s.id === subIdToReject);
    if (target) {
      const record: AuditHistoryRecord = {
        id: `${target.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: target.title,
        type: target.type,
        author: target.author,
        submittedAt: target.submittedAt,
        decision: "Rejected",
        decidedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + " " + new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        actedBy: currentUser.username,
        data: target.data
      };
      const updatedHistory = [record, ...auditHistory];
      setAuditHistory(updatedHistory);
      localStorage.setItem("pff_audit_history", JSON.stringify(updatedHistory));
    }

    onRejectSub(subIdToReject);
    if (selectedSubId === subIdToReject) {
      setSelectedSubId(null);
      setIsEditing(false);
    }
    setSubIdToReject(null);
    triggerToast("Submission rejected and removed from queue.");
  };

  const purgeHistory = () => {
    if (window.confirm("Are you sure you want to permanently clear all past content review decisions? This action cannot be undone.")) {
      setAuditHistory([]);
      localStorage.removeItem("pff_audit_history");
      setSelectedHistoryId(null);
      triggerToast("Audit history logs wiped successfully!");
    }
  };

  // Filtering + Sorting pending grid queue
  const filteredAndSortedPending = pendingSubmissions
    .filter(sub => {
      const matchesFilter = activeFilter === "all" || sub.type === activeFilter;
      const matchesDiff = difficultyFilter === "all" || sub.data.difficulty === difficultyFilter;
      const matchesSearch = 
        sub.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        sub.author.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesDiff && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "title-asc") {
        return a.title.localeCompare(b.title);
      } else if (sortBy === "title-desc") {
        return b.title.localeCompare(a.title);
      } else if (sortBy === "date-asc") {
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      } else {
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      }
    });

  // Filtering history
  const filteredHistory = auditHistory.filter(record => {
    const matchesSearch = record.title.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
                          record.author.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
                          record.actedBy.toLowerCase().includes(historySearchTerm.toLowerCase());
    const matchesType = historyTypeFilter === "all" || record.type === historyTypeFilter;
    const matchesDecision = historyDecisionFilter === "all" || record.decision === historyDecisionFilter;
    return matchesSearch && matchesType && matchesDecision;
  });

  // Reusable exact visual matched renderer
  const renderSubmissionPreview = (
    type: "python" | "turtle" | "project" | "blog",
    title: string,
    author: string,
    submittedAt: string,
    difficulty: DifficultyLevel,
    category: string,
    tags: string[],
    data: any
  ) => {
    return (
      <div className="space-y-4">
        <SubmissionCard
          sub={{
            id: "viewport-preview",
            title,
            type,
            author,
            submittedAt,
            data
          }}
          isSelected={true}
          onSelect={() => {}}
          onApprove={() => handleApprove(selectedSubId || "")}
          onReject={() => handleReject(selectedSubId || "")}
          onEdit={() => startEditing(selectedSub || pendingSubmissions[0])}
        />
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 select-none">
      
      {/* Toast Notification HUD */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900 border border-slate-800 text-white text-[11.5px] font-mono py-3 px-5 rounded-xl shadow-xl flex items-center gap-2.5 select-none"
          >
            <span className="w-1.5 h-1.5 bg-[#FF9B6A] rounded-full animate-ping shrink-0" />
            <span className="font-semibold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Moderation Admin Dashboard Header Panel */}
      <div className="relative bg-white border border-slate-200/85 rounded-3xl p-6.5 md:p-8 shadow-3xs overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Background ambient pattern decoration */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-purple-100/30 to-rose-100/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-4 text-left relative z-10">
          <div className="w-12 h-12 bg-purple-50 border border-purple-150 rounded-2xl flex items-center justify-center shadow-3xs text-purple-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">
              Administrative Control Terminal
            </h1>
            <p className="text-xs text-slate-500 font-light flex items-center gap-1.5 leading-none">
              <span>Connect safe moderation triggers</span>
              <span>•</span>
              <span className="font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-[10px] font-bold">
                Level Admin: @{currentUser.username}
              </span>
            </p>
          </div>
        </div>

        {/* Dashboard overview analytics cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 shrink-0 sm:min-w-[340px] text-center relative z-10 font-mono">
          <div className="bg-slate-50 border border-slate-150 p-2.5 px-3 md:px-5 md:py-3.5 rounded-2xl shadow-4xs space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Awaiting</span>
            <span className="text-base sm:text-lg font-bold text-slate-800 block">
              {pendingSubmissions.length}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-150 p-2.5 px-3 md:px-4 md:py-3.5 rounded-2xl shadow-4xs space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Approved</span>
            <span className="text-base sm:text-lg font-bold text-emerald-600 block">
              {auditHistory.filter(h => h.decision === "Approved").length}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-150 p-2.5 px-3 md:px-4 md:py-3.5 rounded-2xl shadow-4xs space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Rejected</span>
            <span className="text-base sm:text-lg font-bold text-red-500 block">
              {auditHistory.filter(h => h.decision === "Rejected").length}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Navigation tab triggers */}
      <div className="flex border-b border-slate-200 gap-1.5 overflow-x-auto select-none">
        {[
          { id: "pending", name: "Submission audit Queue", count: pendingSubmissions.length, icon: SlidersHorizontal },
          { id: "history", name: "Audit Decision History Log", count: auditHistory.length, icon: History },
          { id: "live", name: "Manage Live Platform Posts", count: combinedLiveItems.length, icon: ShieldCheck }
        ].map(tab => {
          const isSelected = activeTab === tab.id;
          const TIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSelectedSubId(null);
                setSelectedHistoryId(null);
                setSelectedLiveId(null);
              }}
              className={`pb-3 px-4 font-sans text-xs font-semibold tracking-tight whitespace-nowrap flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                isSelected 
                  ? "border-purple-600 text-purple-700 font-bold" 
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <TIcon className="w-4 h-4 shrink-0" />
              <span>{tab.name}</span>
              <span className={`px-1.5 py-0.2 px-[5px] rounded-full text-[9px] font-mono leading-none ${
                isSelected ? "bg-purple-100 text-purple-700 font-bold" : "bg-slate-100 text-slate-500"
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* =================================================================
          TAB 1: PRIMARY SUBMISSION AUDITING QUEUE VIEW
         ================================================================= */}
      {activeTab === "pending" && (
        <ErrorBoundary name="Pending Audit Queue" size="large">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: UNIFIED DATA GRID COMPONENT */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Unified Data Grid Filters</span>
                <span className="text-slate-455">({filteredAndSortedPending.length} listed)</span>
              </h3>
            </div>

            {/* Comprehensive search and sorting toolbox panel */}
            <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3 shadow-3xs text-left">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Query title, author handle, content keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-purple-500/20 focus:outline-none focus:border-purple-500 text-slate-800 transition"
                />
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                <div className="space-y-1 text-left">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-455 block pl-0.5">Difficulty level:</label>
                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value as any)}
                    className="w-full bg-white border border-slate-205 rounded-xl p-2 text-xs text-slate-700 font-medium focus:ring-2 focus:ring-purple-500/20 focus:outline-none outline-none"
                  >
                    <option value="all">All Difficulties</option>
                    <option value="Beginner">Beginner Level</option>
                    <option value="Intermediate">Intermediate Level</option>
                    <option value="Advanced">Advanced Level</option>
                  </select>
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-455 block pl-0.5">Order Sequence By:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full bg-white border border-slate-205 rounded-xl p-2 text-xs text-slate-700 font-medium focus:ring-2 focus:ring-purple-500/20 focus:outline-none outline-none"
                  >
                    <option value="date-desc">Newest Received</option>
                    <option value="date-asc">Oldest Received</option>
                    <option value="title-asc">Title (A to Z)</option>
                    <option value="title-desc">Title (Z to A)</option>
                  </select>
                </div>
              </div>

              {/* Filter Row Badges */}
              <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-200/50">
                {[
                  { id: "all", name: "All Types", icon: Filter },
                  { id: "python", name: "Python", icon: Terminal },
                  { id: "turtle", name: "Turtle", icon: Palette },
                  { id: "project", name: "Project", icon: Cpu },
                  { id: "blog", name: "Blog", icon: BookOpen }
                ].map(f => {
                  const isSelected = activeFilter === f.id;
                  const FIcon = f.icon;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setActiveFilter(f.id as any)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition border border-transparent ${
                        isSelected 
                          ? "bg-slate-900 border border-slate-900 text-white shadow-3xs" 
                          : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      <FIcon className="w-3.5 h-3.5 animate-none" />
                      <span>{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Unified data-grid list results table */}
            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredAndSortedPending.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-450 text-xs font-light bg-slate-50/50">
                  <ArchiveRestore className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  No pending submissions matching criteria were found.
                </div>
              ) : (
                filteredAndSortedPending.map((sub) => {
                  const isSelected = selectedSubId === sub.id;
                  const thumbnail = sub.type === "turtle" ? sub.data.proofImage : 
                                    sub.type === "project" ? sub.data.outputProofImage : 
                                    sub.type === "blog" ? (sub.data.customCoverImage || null) : null;
                  
                  return (
                    <div
                      key={sub.id}
                      onClick={() => {
                        setSelectedSubId(sub.id);
                        setIsEditing(false);
                      }}
                      className={`w-full p-4 border rounded-2xl text-left transition duration-150 relative flex flex-col justify-between group cursor-pointer shadow-3xs select-none ${
                        isSelected 
                          ? "bg-purple-50/30 border-purple-400 ring-1 ring-purple-450" 
                          : "bg-white border-slate-150 hover:bg-slate-50/50 hover:border-slate-300"
                      }`}
                    >
                      <div className="space-y-3 w-full animate-none">
                        <div className="flex items-center justify-between w-full font-mono text-[9.5px]">
                          <span className={`px-2 py-0.5 rounded-md font-bold uppercase tracking-wider border flex items-center gap-1 ${getTypeStyle(sub.type)}`}>
                            {getTypeIcon(sub.type)}
                            <span>{sub.type}</span>
                          </span>

                          <span className="text-slate-400 flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3" />
                            <span>{sub.submittedAt}</span>
                          </span>
                        </div>

                        {/* Title Row with Thumbnail preview triggers */}
                        <div className="flex items-start gap-3">
                          {thumbnail && (
                            <div className="w-11 h-11 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden shrink-0 shadow-4xs mt-0.5">
                              <img src={thumbnail} alt="thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 leading-tight text-left">
                            <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 pr-1 group-hover:text-purple-600 transition font-display">
                              {sub.title}
                            </h4>
                            <span className="text-[10px] text-slate-400 font-medium block mt-1 filter brightness-95">
                              Author: <span className="font-bold text-[#FF9B6A]">@{sub.author}</span>
                            </span>
                          </div>
                        </div>

                        {/* Specifications Column details */}
                        <div className="flex items-center justify-between text-[10.5px] pt-3 border-t border-slate-100 mt-2 font-sans select-none">
                          <div className="flex items-center gap-2">
                            <span className="bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded text-[9.5px] font-mono">
                              {sub.data.difficulty || "Beginner"}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                handleApprove(sub.id);
                              }}
                              className="bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 text-emerald-700 hover:text-white px-2 py-0.5 rounded-md text-[9px] font-bold uppercase transition flex items-center gap-0.5 cursor-pointer shadow-4xs"
                              title="Audit approve & post live"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => {
                                handleReject(sub.id);
                              }}
                              className="bg-red-50 hover:bg-red-650 border border-red-200 text-red-650 hover:text-white px-2 py-0.5 rounded-md text-[9px] font-bold uppercase transition flex items-center gap-0.5 cursor-pointer shadow-4xs"
                              title="Audit reject and remove"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* RIGHT SIDE: AUDITING WORKSPACE PREVIEW & INLINE EDITOR */}
          <div className="lg:col-span-7">
            
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <span>02 • Interactive Auditee Viewport Preview</span>
                {selectedSub && (
                  <span className="lowercase text-slate-450 font-normal">({selectedSub.title})</span>
                )}
              </h3>

              {!selectedSub ? (
                <div className="bg-white border border-slate-150 p-16 rounded-3xl text-center space-y-4 shadow-sm text-left">
                  <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto border border-slate-100 text-slate-400 shadow-inner">
                    <Eye className="w-6 h-6 text-slate-400" />
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <h4 className="text-sm font-semibold text-slate-700 font-display">Audit selection workspace empty</h4>
                    <p className="text-slate-400 text-xs leading-relaxed font-light font-sans text-center">
                      Choose any submission item listed on the left to verify coordinates drawing loops, lesson walkthrough workbook worksheets, cover images, and HTML layout snippets, and update or approve them instantly.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 text-left relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-purple-500"></div>

                  {/* Top Auditee Review Toolbar */}
                  <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-pulse" />
                      <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">Awaiting Audit Decision</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isEditing ? (
                        <>
                          <button
                            onClick={saveEdits}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition select-none"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                          </button>
                          <button
                            onClick={() => setIsEditing(false)}
                            className="bg-slate-100 hover:bg-slate-205 text-slate-600 border border-slate-200 font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition select-none"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditing(selectedSub)}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition-all select-none"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            onClick={() => handleApprove(selectedSub.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition shadow-xs select-none"
                            title="Release content to playground public channels"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Approve & Publish</span>
                          </button>
                          <button
                            onClick={() => handleReject(selectedSub.id)}
                            className="bg-red-50 hover:bg-red-500 border border-red-100 text-red-600 hover:text-white font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition shadow-4xs select-none"
                            title="Reject and delete submission"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Workspace Audit Content Render */}
                  <div className="space-y-4 select-text">
                    {isEditing ? (
                      /* AUDIT INLINE EDITOR PANELS */
                      <div className="space-y-4 text-xs font-sans text-slate-700 select-none">
                        
                        <div className="space-y-1.5 text-left">
                          <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">Submission Title Header</label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none text-xs text-slate-800 font-bold"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 text-left">
                            <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">Difficulty Grade</label>
                            <select
                              value={editDifficulty}
                              onChange={(e) => setEditDifficulty(e.target.value as any)}
                              className="w-full bg-slate-55 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none text-xs text-slate-800 font-semibold outline-none"
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Advanced">Advanced</option>
                            </select>
                          </div>

                          <div className="space-y-1.5 text-left">
                            <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">System Category Namespace</label>
                            <input
                              type="text"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              placeholder="E.g. Algorithms, Mathematics..."
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none text-xs text-slate-800 font-medium"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5 text-left">
                          <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">Hashtag Keywords (comma separated)</label>
                          <input
                            type="text"
                            value={editTagsRaw}
                            onChange={(e) => setEditTagsRaw(e.target.value)}
                            placeholder="algebra, sandbox, loops"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none text-xs text-slate-800 font-medium"
                          />
                        </div>

                        <div className="space-y-1.5 text-left">
                          <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">Summary Mandate Description</label>
                          <textarea
                            rows={3}
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none text-xs text-slate-700 rounded-xl leading-relaxed"
                          />
                        </div>

                        <div className="space-y-1.5 text-left">
                          <label className="font-bold text-slate-600 uppercase tracking-wide text-[10px] pl-0.5 font-mono">Source code script text</label>
                          <textarea
                            rows={10}
                            value={editCode}
                            onChange={(e) => setEditCode(e.target.value)}
                            className="w-full bg-[#090D16] text-[#A6E22E] border border-slate-850 rounded-xl p-4 focus:ring-2 focus:ring-purple-500/20 text-xs font-mono leading-relaxed focus:outline-none"
                            style={{ tabSize: 4 }}
                          />
                        </div>

                      </div>
                    ) : (
                      /* DETAILED EXACT VISUAL PREVIEW VIEWPORT */
                      renderSubmissionPreview(
                        selectedSub.type,
                        selectedSub.title,
                        selectedSub.author,
                        selectedSub.submittedAt,
                        selectedSub.data.difficulty || "Beginner",
                        selectedSub.data.category || "",
                        selectedSub.data.tags || [],
                        selectedSub.data
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
        </ErrorBoundary>
      )}

      {/* =================================================================
          TAB 2: DECISIONS TRACKER AUDIT HISTORY TAB VIEW
         ================================================================= */}
      {activeTab === "history" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: DECISIONS LIST LOGS TABLE */}
          <div className="lg:col-span-5">
            <AuditHistoryTable
              filteredHistory={filteredHistory}
              auditHistory={auditHistory}
              selectedHistoryId={selectedHistoryId}
              setSelectedHistoryId={setSelectedHistoryId}
              purgeHistory={purgeHistory}
              historySearchTerm={historySearchTerm}
              setHistorySearchTerm={setHistorySearchTerm}
              historyTypeFilter={historyTypeFilter}
              setHistoryTypeFilter={setHistoryTypeFilter}
              historyDecisionFilter={historyDecisionFilter}
              setHistoryDecisionFilter={setHistoryDecisionFilter}
            />
          </div>

          {/* RIGHT SIDE: HISTORIC SUBMISSION RENDERING READ-ONLY */}
          <div className="lg:col-span-7">
            
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <span>02 • Decisions Auditor Log Viewport</span>
                {selectedHistory && (
                  <span className="lowercase text-slate-450 font-normal">({selectedHistory.title})</span>
                )}
              </h3>

              {!selectedHistory ? (
                <div className="bg-white border border-slate-150 p-16 rounded-3xl text-center space-y-4 shadow-sm text-left">
                  <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-slate-150 text-slate-400 shadow-inner">
                    <History className="w-6 h-6 text-slate-450" />
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <h4 className="text-sm font-semibold text-slate-700 font-display">Audit selection empty</h4>
                    <p className="text-slate-400 text-xs leading-relaxed font-light font-sans text-center">
                      Select any logged decision on the left to inspect its submitted code sequences and documentation assets in read-only status.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-205 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 text-left relative overflow-hidden">
                  {/* Status strip top */}
                  <div className={`absolute top-0 left-0 w-full h-1 ${selectedHistory.decision === "Approved" ? "bg-emerald-500" : "bg-red-500"}`}></div>

                  <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className={`w-2.5 h-2.5 rounded-full ${selectedHistory.decision === "Approved" ? "bg-emerald-500 animate-pulse" : "bg-red-500 animate-pulse"}`} />
                      <span className="font-bold text-slate-500 uppercase tracking-wider">
                        Action: {selectedHistory.decision} on {selectedHistory.decidedAt}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 px-3 py-1.5 rounded-xl text-[10px] font-mono font-medium text-slate-500">
                      Reviewed by: <strong className="font-bold">@{selectedHistory.actedBy}</strong>
                    </div>
                  </div>

                  {/* Render exact visual matching read-only code and content of the history item */}
                  <div className="space-y-4 select-text">
                    {renderSubmissionPreview(
                      selectedHistory.type,
                      selectedHistory.title,
                      selectedHistory.author,
                      selectedHistory.submittedAt,
                      selectedHistory.data.difficulty || "Beginner",
                      selectedHistory.data.category || "",
                      selectedHistory.data.tags || [],
                      selectedHistory.data
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* =================================================================
          TAB 3: MANAGE LIVE CONTENT VIEW
         ================================================================= */}
      {activeTab === "live" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-none">
          
          {/* LEFT SIDE: LIST OF LIVE ITEMS */}
          <div className="lg:col-span-12 xl:col-span-5">
            <LiveContentTable
              filteredLiveItems={filteredLiveItems}
              selectedLiveId={selectedLiveId}
              selectedLiveType={selectedLiveType}
              setSelectedLiveId={setSelectedLiveId}
              setSelectedLiveType={setSelectedLiveType}
              setLiveIdToDelete={setLiveIdToDelete}
              setLiveTypeToDelete={setLiveTypeToDelete}
              liveSearchTerm={liveSearchTerm}
              setLiveSearchTerm={setLiveSearchTerm}
              liveTypeFilter={liveTypeFilter}
              setLiveTypeFilter={setLiveTypeFilter}
            />
          </div>

          {/* RIGHT SIDE: SELECTED ITEM INSPECTION & DELETION CONTROLS */}
          <div className="lg:col-span-12 xl:col-span-7 space-y-4">
            
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-xl min-h-[480px] relative overflow-hidden flex flex-col justify-between text-left">
              
              {!selectedLiveItemInfo ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full border border-slate-100 flex items-center justify-center shadow-4xs text-slate-350">
                    <Trash2 className="w-8 h-8 font-extrabold" />
                  </div>
                  <div className="space-y-1.5 max-w-sm mx-auto">
                    <h4 className="font-bold text-slate-705 tracking-tight font-display">
                      No Post Selected
                    </h4>
                    <p className="text-xs text-slate-450 leading-relaxed font-light font-sans text-center">
                      Select any published live entry from the sidebar list to inspect source files, output previews, metadata, and trigger administrative delete operations.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-8 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header Controls */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest block leading-none">Live Item Operations</span>
                        <h3 className="text-base font-bold tracking-tight text-slate-800 mt-1 block">
                          Published Preview
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setLiveIdToDelete(selectedLiveItemInfo.id);
                          setLiveTypeToDelete(selectedLiveItemInfo.type);
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm active:scale-95 cursor-pointer border-none outline-none"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Live Post</span>
                      </button>
                    </div>

                    {/* Pre-rendered walk-through preview */}
                    <div className="space-y-4 select-text">
                      {renderSubmissionPreview(
                        selectedLiveItemInfo.type,
                        selectedLiveItemInfo.title,
                        selectedLiveItemInfo.author,
                        "Published Live",
                        selectedLiveItemInfo.difficulty as any,
                        selectedLiveItemInfo.category,
                        selectedLiveItemInfo.item.tags || [],
                        selectedLiveItemInfo.item
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Modal confirmation alerts */}
      <AnimatePresence>
        {liveIdToDelete && liveTypeToDelete && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-6 text-center text-slate-800 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-red-600"></div>

              <div className="w-14 h-14 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mx-auto shadow-4xs text-red-600">
                <Trash2 className="w-6 h-6 animate-pulse animate-none" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 leading-none font-display">
                  Confirm Permanent Live Deletion
                </h3>
                <p className="text-slate-500 text-xs font-light leading-relaxed">
                  Are you absolutely sure you want to permanently delete the live published post <strong className="font-semibold text-slate-800">“{combinedLiveItems.find(i => i.id === liveIdToDelete && i.type === liveTypeToDelete)?.title || liveIdToDelete}”</strong>? 
                  <br />
                  <span className="text-red-500 font-semibold block mt-1 font-sans">This deletes it from public homepage, explore galleries, and cannot be undone.</span>
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2 select-none">
                <button
                  type="button"
                  onClick={() => {
                    setLiveIdToDelete(null);
                    setLiveTypeToDelete(null);
                  }}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-755 hover:text-slate-900 rounded-xl text-xs font-bold font-sans cursor-pointer transition border border-slate-200 active:scale-95 outline-none"
                >
                  No, Keep It
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteLiveItem}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold font-sans cursor-pointer transition shadow-md active:scale-95 border-none outline-none"
                >
                  Yes, Delete Item
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {subIdToReject && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-6 text-center text-slate-800 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500"></div>

              <div className="w-14 h-14 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mx-auto shadow-4xs text-red-655">
                <Trash2 className="w-6 h-6 animate-none" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 leading-none font-display">
                  Confirm Rejection & Permanent Deletion
                </h3>
                <p className="text-slate-505 text-xs font-light leading-relaxed">
                  Are you absolutely sure you want to reject and permanently delete <strong className="font-semibold text-slate-800">“{pendingSubmissions.find(s => s.id === subIdToReject)?.title || "this submission"}”</strong>? This action is immediate and cannot be undone.
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2 select-none">
                <button
                  type="button"
                  onClick={() => setSubIdToReject(null)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-205 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-bold font-sans cursor-pointer transition border border-slate-200 active:scale-95 outline-none"
                >
                  No, Keep It
                </button>
                <button
                  type="button"
                  onClick={() => confirmReject()}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold font-sans cursor-pointer transition shadow-md active:scale-95 border-none outline-none"
                >
                  Yes, Reject & Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
