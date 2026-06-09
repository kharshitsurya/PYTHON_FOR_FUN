import { useState, FormEvent, DragEvent, ChangeEvent, useRef, useEffect, ClipboardEvent, KeyboardEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  UploadCloud, 
  FileCode2, 
  Check, 
  Users, 
  Sparkles, 
  ChevronRight, 
  Terminal, 
  Palette, 
  BookOpen, 
  Cpu, 
  Trash2, 
  Award,
  Zap,
  Code,
  File,
  Settings,
  Eye,
  CheckCircle2,
  Clock,
  Workflow,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Redo2,
  Undo2,
  Highlighter,
  Eraser,
  Loader2
} from "lucide-react";
import { 
  CommunitySubmission, 
  UserSession, 
  DifficultyLevel, 
  PythonCodeExample, 
  TurtleSample, 
  ProjectItem, 
  BlogArticle 
} from "../types";
import { CONTENT_TYPES, ContentType } from "../constants/contentTypes";
import { TipTapBlogEditor, renderTiptapContent } from "./TipTapBlogEditor";
import { sanitizeHtml } from "../utils/sanitize";
import { validationService, renderingService, uploadService, supabaseService } from "../services";
import { ErrorBoundary } from "./ErrorBoundary";

interface UploadPageProps {
  currentUser: UserSession;
  setActivePage: (page: string) => void;
  onAddSubmission: (submission: CommunitySubmission) => void;
  onAddPythonCode?: (code: PythonCodeExample) => void;
  onAddTurtleSample?: (turtle: TurtleSample) => void;
  onAddProject?: (project: ProjectItem) => void;
  onAddBlog?: (blog: BlogArticle) => void;
  onUpdatePythonCode?: (id: string, updates: Partial<PythonCodeExample>) => Promise<void>;
  onDeletePythonCode?: (id: string) => Promise<void>;
  refreshPythonCodes?: () => Promise<void>;
}

type ActiveUploadType = ContentType;

export default function UploadPage({ 
  currentUser, 
  setActivePage,
  onAddSubmission,
  onAddPythonCode,
  onAddTurtleSample,
  onAddProject,
  onAddBlog,
  onUpdatePythonCode,
  onDeletePythonCode,
  refreshPythonCodes
}: UploadPageProps) {
  
  // Guard for guest users (styled like a premium soft SaaS entry card)
  if (!currentUser.isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 min-h-screen flex items-center justify-center bg-slate-50/30">
        <div className="relative w-full max-w-xl bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-sm">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#FF9B6A] rounded-t-3xl"></div>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50/70 border border-amber-100 rounded-full text-[10px] font-semibold text-amber-800">
                <Users className="w-3.5 h-3.5 text-[#FF9B6A]" />
                <span>Student Creator Network</span>
              </div>
              
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Join our Student Creator Network
              </h2>
              
              <p className="text-slate-500 text-xs leading-relaxed font-light">
                To guarantee organic, high-fidelity content inside our interactive learning platforms, code publishing is exclusive to signed-in students. Join our free creative workspace to start publishing!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex gap-3 p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl">
                <Sparkles className="w-4 h-4 text-[#5F8F97] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Earn Knowledge XP</h4>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">
                    Gain up to +40 XP points for each published program/story.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl">
                <Check className="w-4 h-4 text-[#FF9B6A] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Personal Workbook</h4>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">
                    Track customized scripts, bookmarks, and achievements.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl">
                <Users className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Creator Attribution</h4>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">
                    Your attribution, student role, and stats are listed publicly.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 p-3.5 bg-slate-50/50 border border-slate-100 rounded-xl">
                <Terminal className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Interactive Debugger</h4>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">
                    Let others interactively run, fork, and edit your code.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => setActivePage("home")}
                className="px-4 py-2 hover:bg-slate-50 text-slate-500 text-xs font-medium rounded-xl transition cursor-pointer"
              >
                Back to Playground
              </button>
              
              <button
                onClick={() => setActivePage("login")}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl tracking-tight transition shadow-sm cursor-pointer"
              >
                <span>Sign In or Create Account</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 1. Selector State
  const [activeType, setActiveType] = useState<ActiveUploadType>("python");

  // 2. Shared Form Fields State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Beginner");
  const [tagsRaw, setTagsRaw] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");

  // 3. Category States (mapped per content type)
  const [pythonCategory, setPythonCategory] = useState("Basics");
  const [turtleCategory, setTurtleCategory] = useState("Spirals");
  const [projectCategory, setProjectCategory] = useState("Games");
  const [blogCategory, setBlogCategory] = useState("Creative Coding");

  // 4. Code Blocks State
  const [code, setCode] = useState(
    "def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr\n\nnumbers = [64, 34, 25, 12, 22, 11, 90]\nprint('Sorted Array:', bubble_sort(numbers))"
  );
  const [turtleCode, setTurtleCode] = useState(
    "speed(10)\ncolor('cyan')\nbgcolor('black')\n\nfor i in range(120):\n    forward(i * 2)\n    left(59)\n"
  );
  const [projectSourceCode, setProjectSourceCode] = useState(
    "class InventorySystem:\n    def __init__(self):\n        self.items = {}\n\n    def add_item(self, name, qty):\n        self.items[name] = self.items.get(name, 0) + qty\n        print(f'Added {qty} {name}s to inventory!')"
  );
  const [blogCodeSnippet, setBlogCodeSnippet] = useState(
    "def design_banner():\n    print('⚡ Premium Code Elements')"
  );

  // 5. Success Execution Proof and Uploaded Files State
  const [outputProofText, setOutputProofText] = useState("Sorted Array: [11, 12, 22, 25, 34, 64, 90]\n");
  const [proofImage, setProofImage] = useState<string>(""); 
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string; type: string }[]>([]);
  const [coordFiles, setCoordFiles] = useState<{ name: string; size: string; type: string }[]>([]);
  const [proofMediaList, setProofMediaList] = useState<{ id: string; name: string; url: string; type: string }[]>([]);
  const [sandboxEnabled, setSandboxEnabled] = useState(true);
  const [saveFeedback, setSaveFeedback] = useState(false);

  // 6. Project Spec / Detailed Blueprint Fields
  const [projectDuration, setProjectDuration] = useState("3.5 Hours");
  const [projectAim, setProjectAim] = useState("Learn structural object model state saving techniques and collection index parsing by designing standalone command line systems.");
  const [projectFeaturesList, setProjectFeaturesList] = useState<string[]>([
    "Custom recursive function calculations loop",
    "Interactive command-line selection terminal prompts",
    "State serialization files system logging"
  ]);
  const [projectTraceList, setProjectTraceList] = useState<string[]>([
    "🧬 Initializing program variables coordinate buffers...",
    "⏱️ Starting user request event loop...",
    "🔑 Serialized dictionary indices loaded.",
    "🏆 Calculation finished successfully! Exit code 0"
  ]);
  const [projectWalkthroughList, setProjectWalkthroughList] = useState<{ title: string; content: string }[]>([
    { title: "Define Player Model Constructor", content: "Implement custom boundaries to initiate user states inside class constructors." },
    { title: "Procedural Action Loop", content: "Check inputs within infinite recursive loops safely handling formatting errors." },
    { title: "JSON Storage Writes", content: "Mount local file writer streams to serialize current inventories." }
  ]);
  const [projectAssetsMock, setProjectAssetsMock] = useState<{ path: string; size: string; purpose: string; type: string }[]>([
    { path: "configs/initial_rules.json", size: "1.4 KB", type: "JSON Config", purpose: "Preset database containing parameters, levels boundaries and default lists." }
  ]);
  const [projectDocumentsMock, setProjectDocumentsMock] = useState<{ id: string; title: string; filename: string; size: string; type: string }[]>([
    { id: "arch-pdf", title: "Modular Architecture Blueprint Guidelines", filename: "cli_modules_guide.pdf", size: "2.4 MB", type: "PDF" }
  ]);

  // Input fields for listings inside Projects form
  const [featureInput, setFeatureInput] = useState("");
  const [traceInput, setTraceInput] = useState("");
  const [stepTitleInput, setStepTitleInput] = useState("");
  const [stepContentInput, setStepContentInput] = useState("");
  const [assetPathInput, setAssetPathInput] = useState("");
  const [assetPurposeInput, setAssetPurposeInput] = useState("");
  const [assetTypeInput, setAssetTypeInput] = useState("JSON Config");
  const [docTitleInput, setDocTitleInput] = useState("");
  const [docFilenameInput, setDocFilenameInput] = useState("");
  const [docTypeInput, setDocTypeInput] = useState("PDF");

  // 7. Blog Spec / Story Fields
  const [blogExcerpt, setBlogExcerpt] = useState("An elegant exploration of procedural thinking patterns in standard algorithms.");
  const [blogContent, setBlogContent] = useState("<h2>Thinking in Algorithms</h2><p>Algorithms are logical paths of coordinates and states. The bubble sort method acts as a foundational exploration of variables bubble transitions...</p><h3>Core Properties</h3><ul><li>O(n²) complexity limit</li><li>Linear elements checking</li><li>Continuous items swapping operations</li></ul>");
  const [blogReadTime, setBlogReadTime] = useState("5 min read");
  const [blogCoverColor, setBlogCoverColor] = useState("bg-teal/20");

  // Premium Editor States
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashMenuQuery, setSlashMenuQuery] = useState("");
  const [slashMenuIndex, setSlashMenuIndex] = useState(0);
  const [editorFocused, setEditorFocused] = useState(false);
  const [editorWordCount, setEditorWordCount] = useState(0);
  const [editorAutoSaveStatus, setEditorAutoSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [trinketEmbedUrl, setTrinketEmbedUrl] = useState("");

  // 8. Operations and drafting states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [awardedXP, setAwardedXP] = useState(30);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [clearDraftConfirm, setClearDraftConfirm] = useState(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [activePreviewTab, setActivePreviewTab] = useState<"aim" | "assets" | "walkthrough" | "documents" | "code" | "preview">("aim");

  // Ref triggers for custom file selectors
  const imageInputRef = useRef<HTMLInputElement>(null);
  const sourceFilesInputRef = useRef<HTMLInputElement>(null);
  const coordFilesInputRef = useRef<HTMLInputElement>(null);
  const docFilesInputRef = useRef<HTMLInputElement>(null);
  const downloadableResourcesRef = useRef<HTMLDivElement>(null);

  // Helper metadata categories for selectors
  const pythonCategories = ["Basics", "Algorithms", "Data Structures", "Security", "Community Submittals"];
  const turtleCategories = ["Spirals", "Fractals", "Geometry", "Animations", "Community Art"];
  const projectCategories = ["Games", "Automation", "Security"];
  const blogCategories = ["Creative Coding", "Tutorials", "Game Dev", "CS Concepts"];
  const coverColors = [
    { value: "bg-[#5F8F97]/20", label: "Cyan Shimmer", text: "text-teal-700 bg-teal-50" },
    { value: "bg-orange-100", label: "Sunrise Glow", text: "text-orange-700 bg-orange-50" },
    { value: "bg-[#1E293B]/10", label: "Midnight Dusk", text: "text-slate-700 bg-slate-100" },
    { value: "bg-purple-100", label: "Amethyst Orbit", text: "text-purple-750 bg-purple-50" }
  ];

  // Simulated auto-save draft system
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setDraftSavedAt(timeStr);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // 8b. Real Cloud Draft states
  const [loadedDraftId, setLoadedDraftId] = useState<string | null>(null);
  const [userDrafts, setUserDrafts] = useState<PythonCodeExample[]>([]);
  const [isRestoringDraft, setIsRestoringDraft] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [draftActionFeedback, setDraftActionFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchAndPreloadDraft = async () => {
    if (!currentUser.isLoggedIn || !currentUser.id) {
      setUserDrafts([]);
      return;
    }
    setIsRestoringDraft(true);
    try {
      const codes = await supabaseService.getPythonCodes();
      const drafts = codes.filter(
        (c) => c.author_id === currentUser.id && c.status === "draft"
      );
      setUserDrafts(drafts);
      
      // Auto pre-load active workspace draft if none loaded currently
      if (drafts.length > 0 && !loadedDraftId) {
        const latestDraft = drafts[0];
        setTitle(latestDraft.title || "");
        setDescription(latestDraft.description || "");
        setCode(latestDraft.code || "");
        setDifficulty(latestDraft.difficulty || "Beginner");
        setPythonCategory(latestDraft.category || "Basics");
        setOutputProofText(latestDraft.outputProofText || "");
        setStatus("draft");
        setLoadedDraftId(latestDraft.id);
        
        setDraftActionFeedback({
          type: "success",
          message: `Preloaded your latest saved draft: "${latestDraft.title}".`
        });
      }
    } catch (err) {
      console.error("Failed to restore draft from Supabase:", err);
    } finally {
      setIsRestoringDraft(false);
    }
  };

  useEffect(() => {
    fetchAndPreloadDraft();
  }, [currentUser.isLoggedIn, currentUser.id]);

  const handleSaveDraftDirectly = async () => {
    if (!title.trim()) {
      setUploadError("Please supply a blueprint title before saving a draft.");
      return;
    }
    setIsSavingDraft(true);
    setUploadError(null);
    setDraftActionFeedback(null);
    try {
      if (loadedDraftId) {
        if (onUpdatePythonCode) {
          await onUpdatePythonCode(loadedDraftId, {
            title: title.trim(),
            description: description.trim(),
            code: code.trim(),
            difficulty,
            category: pythonCategory,
            status: "draft",
            outputProofText: outputProofText.trim()
          });
        } else {
          await supabaseService.updatePythonCode(loadedDraftId, {
            title: title.trim(),
            description: description.trim(),
            code: code.trim(),
            difficulty,
            category: pythonCategory,
            status: "draft",
            outputProofText: outputProofText.trim()
          }, currentUser.id!);
        }
        setDraftActionFeedback({ type: "success", message: "Draft version successfully updated." });
      } else {
        const created = await supabaseService.createPythonCode(currentUser.id!, {
          title: title.trim(),
          description: description.trim() || `Draft program demonstrating basic computational algorithms in ${pythonCategory}.`,
          code: code.trim(),
          difficulty,
          tags: ["draft", "sandbox"],
          author: currentUser.username || "student_creator",
          category: pythonCategory,
          status: "draft",
          outputProofText: outputProofText.trim()
        });
        setLoadedDraftId(created.id);
        setDraftActionFeedback({ type: "success", message: "Draft created successfully in your workspace." });
      }
      
      await fetchAndPreloadDraft();
      if (refreshPythonCodes) {
        await refreshPythonCodes();
      }
    } catch (err: any) {
      console.error("Cloud draft write failed:", err);
      setDraftActionFeedback({ type: "error", message: err.message || "Failed to persist draft." });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleDeleteDraftDirectly = async (id: string) => {
    if (!currentUser.isLoggedIn || !currentUser.id) return;
    try {
      if (onDeletePythonCode) {
        await onDeletePythonCode(id);
      } else {
        await supabaseService.deletePythonCode(id, currentUser.id);
      }
      
      if (loadedDraftId === id) {
        setLoadedDraftId(null);
        setTitle("");
        setDescription("");
        setCode(
          "def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr\n\nnumbers = [64, 34, 25, 12, 22, 11, 90]\nprint('Sorted Array:', bubble_sort(numbers))"
        );
        setStatus("published");
        setPythonCategory("Basics");
      }
      
      await fetchAndPreloadDraft();
      if (refreshPythonCodes) {
        await refreshPythonCodes();
      }
      setDraftActionFeedback({
        type: "success",
        message: "Draft deleted successfully."
      });
    } catch (err: any) {
      console.error("Failed to delete draft:", err);
      setDraftActionFeedback({
        type: "error",
        message: err.message || "Failed to delete draft."
      });
    }
  };

  const handleStartFresh = () => {
    setLoadedDraftId(null);
    setTitle("");
    setDescription("");
    setCode(
      "def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr\n\nnumbers = [64, 34, 25, 12, 22, 11, 90]\nprint('Sorted Array:', bubble_sort(numbers))"
    );
    setOutputProofText("Sorted Array: [11, 12, 22, 25, 34, 64, 90]\n");
    setStatus("published");
    setPythonCategory("Basics");
    setDraftActionFeedback({
      type: "success",
      message: "Workspace reset successfully to start fresh."
    });
  };

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pasteNotification, setPasteNotification] = useState<string | null>(null);

  // States for toggleable code snippet, custom cover image, and uploaded files inside Blog
  const [includeBlogSnippet, setIncludeBlogSnippet] = useState(false);
  const [customCoverImage, setCustomCoverImage] = useState<string | null>(null);
  const [blogUploadedFiles, setBlogUploadedFiles] = useState<Array<{ name: string; size: string; type: string; url: string; }>>([]);

  const coverImageInputRef = useRef<HTMLInputElement>(null);
  const blogFilesInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDifficulty("Beginner");
    setTagsRaw("");
    
    setPythonCategory("Basics");
    setTurtleCategory("Spirals");
    setProjectCategory("Games");
    setBlogCategory("Creative Coding");

    setCode(
      "def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr\n\nnumbers = [64, 34, 25, 12, 22, 11, 90]\nprint('Sorted Array:', bubble_sort(numbers))"
    );
    setTurtleCode(
      "speed(10)\ncolor('cyan')\nbgcolor('black')\n\nfor i in range(120):\n    forward(i * 2)\n    left(59)\n"
    );
    setProjectSourceCode(
      "class InventorySystem:\n    def __init__(self):\n        self.items = {}\n\n    def add_item(self, name, qty):\n        self.items[name] = self.items.get(name, 0) + qty\n        print(f'Added {qty} {name}s to inventory!')"
    );
    setBlogCodeSnippet(
      "def design_banner():\n    print('⚡ Premium Code Elements')"
    );

    setOutputProofText("Sorted Array: [11, 12, 22, 25, 34, 64, 90]\n");
    setProofImage("");
    setUploadedFiles([]);
    setCoordFiles([]);
    setProofMediaList([]);
    setSandboxEnabled(true);
    setSaveFeedback(false);

    setProjectDuration("3.5 Hours");
    setProjectAim("Learn structural object model state saving techniques and collection index parsing by designing standalone command line systems.");
    setProjectFeaturesList([
      "Custom recursive function calculations loop",
      "Interactive command-line selection terminal prompts",
      "State serialization files system logging"
    ]);
    setProjectTraceList([
      "🧬 Initializing program variables coordinate buffers...",
      "⏱️ Starting user request event loop...",
      "🔑 Serialized dictionary indices loaded.",
      "🏆 Calculation finished successfully! Exit code 0"
    ]);
    setProjectWalkthroughList([
      { title: "Define Player Model Constructor", content: "Implement custom boundaries to initiate user states inside class constructors." },
      { title: "Procedural Action Loop", content: "Check inputs within infinite recursive loops safely handling formatting errors." },
      { title: "JSON Storage Writes", content: "Mount local file writer streams to serialize current inventories." }
    ]);
    setProjectAssetsMock([
      { path: "configs/initial_rules.json", size: "1.4 KB", type: "JSON Config", purpose: "Preset database containing parameters, levels boundaries and default lists." }
    ]);
    setProjectDocumentsMock([
      { id: "arch-pdf", title: "Modular Architecture Blueprint Guidelines", filename: "cli_modules_guide.pdf", size: "2.4 MB", type: "PDF" }
    ]);

    setFeatureInput("");
    setTraceInput("");
    setStepTitleInput("");
    setStepContentInput("");
    setAssetPathInput("");
    setAssetPurposeInput("");
    setAssetTypeInput("JSON Config");
    setDocTitleInput("");
    setDocFilenameInput("");
    setDocTypeInput("PDF");

    setBlogExcerpt("An elegant exploration of procedural thinking patterns in standard algorithms.");
    setBlogContent("<h2>Thinking in Algorithms</h2><p>Algorithms are logical paths of coordinates and states. The bubble sort method acts as a foundational exploration of variables bubble transitions...</p><h3>Core Properties</h3><ul><li>O(n²) complexity limit</li><li>Linear elements checking</li><li>Continuous items swapping operations</li></ul>");
    setBlogReadTime("5 min read");
    setBlogCoverColor("bg-teal/20");
    setIncludeBlogSnippet(false);
    setCustomCoverImage(null);
    setBlogUploadedFiles([]);
    setDraftSavedAt(null);
    setUploadError(null);
    setTrinketEmbedUrl("");
    setLoadedDraftId(null);
    setDraftActionFeedback(null);
  };

  // Reset form thoroughly on mount to ensure clean slate (only if guest)
  useEffect(() => {
    if (!currentUser.isLoggedIn) {
      resetForm();
    }
  }, [currentUser.isLoggedIn]);

  // Quick reset on selector changes with default elegant coordinates placeholder
  const handleTypeChange = (type: ActiveUploadType) => {
    setActiveType(type);
    setTitle("");
    setDescription("");
    setTagsRaw("");
  };

  // Drag over states uploaders
  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent, uploadTarget: "proof" | "sources" | "coords" | "docs") => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files) {
      for (let i = 0; i < e.dataTransfer.files.length; i++) {
        const file = e.dataTransfer.files[i];
        if (file) {
          handleFileProcessing(file, uploadTarget);
        }
      }
    }
  };

  // Core file extraction logic
  const handleFileProcessing = async (file: File, uploadTarget: "proof" | "sources" | "coords" | "docs") => {
    let category: "image" | "document" | "project_zip" | "profile" | "source_code" | "coordinate_data" | "any_safe" = "any_safe";
    if (uploadTarget === "proof") {
      category = "any_safe"; // To allow both screenshots (image) and potential audio/video walkthrough proof formats
    } else if (uploadTarget === "sources") {
      category = "source_code";
    } else if (uploadTarget === "coords") {
      category = "coordinate_data";
    } else if (uploadTarget === "docs") {
      category = "any_safe"; // To allow PDF, ZIP, TXT, DOCX, etc.
    }

    const validation = await validationService.validateFile(file, category);
    if (!validation.isValid) {
      setUploadError(`Upload Rejected: ${validation.error}`);
      return;
    }
    setUploadError(null);

    const sizeFormatted = renderingService.formatBytes(file.size);
    
    // Security screening for executables, scripting shells, and malicious virus/hack-vectors
    const filename = file.name;
    const lastDotIndex = filename.lastIndexOf('.');
    const extDecimal = lastDotIndex !== -1 ? filename.substring(lastDotIndex + 1).toLowerCase() : "";

    if (uploadTarget === "proof") {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          const fileData = uploadEvent.target.result as string;
          if (file.type.startsWith("image")) {
            setProofImage(fileData);
          } else if (!proofImage) {
            setProofImage("video-placeholder");
          }
          setProofMediaList(prev => [...prev, {
            id: `proof-${crypto.randomUUID()}`,
            name: file.name,
            url: fileData,
            type: file.type.startsWith("video") ? "video" : "image"
          }]);
        }
      };
      reader.readAsDataURL(file);
    } else if (uploadTarget === "sources") {
      setUploadedFiles(prev => [...prev, { name: file.name, size: sizeFormatted, type: file.type || "Source" }]);
    } else if (uploadTarget === "coords") {
      setCoordFiles(prev => [...prev, { name: file.name, size: sizeFormatted, type: file.type || "Dataset" }]);
    } else if (uploadTarget === "docs") {
      const generatedDocId = `doc-${crypto.randomUUID()}`;
      const docType = extDecimal ? extDecimal.toUpperCase() : "DOC";
      setProjectDocumentsMock(prev => [...prev, {
        id: generatedDocId,
        title: filename.substring(0, lastDotIndex) || filename,
        filename: filename,
        size: sizeFormatted,
        type: docType
      }]);
    }
  };

  const handleManualFileChange = (e: ChangeEvent<HTMLInputElement>, uploadTarget: "proof" | "sources" | "coords" | "docs") => {
    if (e.target.files) {
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        if (file) {
          handleFileProcessing(file, uploadTarget);
        }
      }
    }
  };

  const handlePasteInNarrative = (e: ClipboardEvent<HTMLDivElement>) => {
    const clipboardItems = e.clipboardData?.items;
    if (!clipboardItems) return;

    for (let i = 0; i < clipboardItems.length; i++) {
      const item = clipboardItems[i];
      if (item.type.indexOf("image") !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              const base64Url = event.target.result as string;
              
              // Insert image directly into editor as an interactive element
              const imgHtml = `<div><img src="${base64Url}" alt="Pasted Image" /></div>`;
              
              document.execCommand("insertHTML", false, imgHtml);
              
              if (editorRef.current) {
                setBlogContent(editorRef.current.innerHTML);
              }
              
              setPasteNotification("Drawing Document Image Pasted Successfully!");
              
              setTimeout(() => {
                setPasteNotification(null);
              }, 4000);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const autoSaveTimerRef = useRef<any>(null);

  const runFormatCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  const handleEditorInput = () => {
    if (!editorRef.current) return;
    
    const html = editorRef.current.innerHTML;
    setBlogContent(html);

    // Update word count (strip HTML tags)
    const textOnly = editorRef.current.innerText || "";
    const words = textOnly.trim().split(/\s+/).filter(w => w.length > 0);
    setEditorWordCount(words.length);

    // Trigger debounced auto-save
    setEditorAutoSaveStatus("saving");
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      localStorage.setItem("premium_editor_blog_draft", html);
      localStorage.setItem("premium_editor_blog_draft_time", new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setEditorAutoSaveStatus("saved");
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
  };

  // Define slash commands available for premium editing
  const SLASH_COMMANDS = [
    { id: "h2", label: "Heading 1", desc: "Large display section title", shortcut: "# + Space" },
    { id: "h3", label: "Heading 2", desc: "Sub-section header", shortcut: "## + Space" },
    { id: "blockquote", label: "Quote Block", desc: "Notion-style highlight quote", shortcut: "> + Space" },
    { id: "unorderedList", label: "Bulleted List", desc: "Clean bullet points", shortcut: "- + Space" },
    { id: "orderedList", label: "Numbered List", desc: "Sequential list steps", shortcut: "1. + Space" },
    { id: "codeblock", label: "Code Block", desc: "Syntax-highlighted code block", shortcut: "``` + Space" },
    { id: "divider", label: "Horizontal Divider", desc: "Clean page separation line", shortcut: "---" },
    { id: "img", label: "Insert Image Link", desc: "Embed an external visual URL", shortcut: "/img" }
  ];

  const filteredCommands = SLASH_COMMANDS.filter(c => 
    c.label.toLowerCase().includes(slashMenuQuery) || 
    c.desc.toLowerCase().includes(slashMenuQuery) ||
    c.id.toLowerCase().includes(slashMenuQuery)
  );

  const applySlashCommand = (cmd: any) => {
    if (!cmd) return;
    setSlashMenuOpen(false);
    
    // Delete the "/" typed triggers
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    const offset = range.startOffset;
    
    if (node.nodeType === Node.TEXT_NODE && offset > 0) {
      const text = node.textContent || "";
      const lastSlashIdx = text.lastIndexOf("/", offset - 1);
      if (lastSlashIdx !== -1) {
        node.textContent = text.substring(0, lastSlashIdx) + text.substring(offset);
        
        // reposition cursor
        const newRange = document.createRange();
        newRange.setStart(node, lastSlashIdx);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
    }

    // Execute slash command action
    if (cmd.id === "h2") {
      document.execCommand("formatBlock", false, "<h2>");
    } else if (cmd.id === "h3") {
      document.execCommand("formatBlock", false, "<h3>");
    } else if (cmd.id === "blockquote") {
      const quoteHtml = `<blockquote class="border-l-4 border-purple-500 bg-slate-50/70 p-4 rounded-r-xl italic my-4 text-slate-700">Write an elegant spotlight quote here...</blockquote><p><br/></p>`;
      document.execCommand("insertHTML", false, quoteHtml);
    } else if (cmd.id === "unorderedList") {
      document.execCommand("insertUnorderedList");
    } else if (cmd.id === "orderedList") {
      document.execCommand("insertOrderedList");
    } else if (cmd.id === "codeblock") {
      const codeBlockHtml = `<pre class="bg-indigo-950/90 border border-slate-800 text-purple-200 font-mono text-[12.5px] p-5 rounded-xl my-4 overflow-x-auto select-text" style="background-color:#0f172a;" contenteditable="true"><code>// Paste custom script or algorithm code here<br/>const calc = (n) =&gt; n * 2;<br/>console.log("Calculated:", calc(21));</code></pre><p><br/></p>`;
      document.execCommand("insertHTML", false, codeBlockHtml);
    } else if (cmd.id === "divider") {
      document.execCommand("insertHorizontalRule");
    } else if (cmd.id === "img") {
      const imgUrl = prompt("Enter Image URL or drag/paste any image screenshot directly inside:");
      if (imgUrl) {
        const imgHtml = `<div class="my-4"><img src="${imgUrl}" alt="Inline block visual" style="max-width:100%; height:auto; border-radius:12px;" /><p><br/></p></div>`;
        document.execCommand("insertHTML", false, imgHtml);
      }
    }
    
    handleEditorInput();
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const key = e.key;
    
    // 1. If slash commands menu is open, capture Arrow keys, Enter, and Escape
    if (slashMenuOpen && filteredCommands.length > 0) {
      if (key === "ArrowDown") {
        e.preventDefault();
        setSlashMenuIndex((prev) => (prev + 1) % filteredCommands.length);
        return;
      }
      if (key === "ArrowUp") {
        e.preventDefault();
        setSlashMenuIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
        return;
      }
      if (key === "Enter") {
        e.preventDefault();
        applySlashCommand(filteredCommands[slashMenuIndex]);
        return;
      }
      if (key === "Escape") {
        e.preventDefault();
        setSlashMenuOpen(false);
        return;
      }
    }

    // 2. Indentation via Tab
    if (key === "Tab") {
      e.preventDefault();
      document.execCommand("insertHTML", false, "&nbsp;&nbsp;&nbsp;&nbsp;");
      return;
    }

    // 3. Keep track of slash key triggers
    if (key === "/") {
      setSlashMenuOpen(true);
      setSlashMenuQuery("");
      setSlashMenuIndex(0);
    } else if (key === " " || key === "Escape" || key === "Enter") {
      // Clear slash menu on spacing or line returns unless Enter is captured above
      setTimeout(() => setSlashMenuOpen(false), 120);
    } else if (key === "Backspace" && slashMenuOpen) {
      setTimeout(() => {
        const selection = window.getSelection();
        const text = selection?.anchorNode?.textContent || "";
        if (!text.includes("/")) {
          setSlashMenuOpen(false);
        } else {
          const parts = text.split("/");
          const query = parts[parts.length - 1] || "";
          setSlashMenuQuery(query.toLowerCase());
        }
      }, 10);
    } else if (slashMenuOpen) {
      setTimeout(() => {
        const selection = window.getSelection();
        const text = selection?.anchorNode?.textContent || "";
        const parts = text.split("/");
        const query = parts[parts.length - 1] || "";
        setSlashMenuQuery(query.toLowerCase());
      }, 10);
    }

    // 4. Keyboard Shortcuts: Cmd/Ctrl + B, I, U, etc.
    if (e.ctrlKey || e.metaKey) {
      if (key.toLowerCase() === "b") {
        e.preventDefault();
        runFormatCommand("bold");
      } else if (key.toLowerCase() === "i") {
        e.preventDefault();
        runFormatCommand("italic");
      } else if (key.toLowerCase() === "u") {
        e.preventDefault();
        runFormatCommand("underline");
      }
    }

    // 5. Instantly support Markdown shortcuts when user presses Space
    if (key === " ") {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const node = range.startContainer;
        const offset = range.startOffset;
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent || "";
          const prefix = text.slice(0, offset).trim();
          
          let formatApplied = false;
          let elementToInsert = "";
          let deleteLength = 0;
          
          if (prefix === "#") {
            elementToInsert = "<h2>";
            deleteLength = 1;
          } else if (prefix === "##") {
            elementToInsert = "<h3>";
            deleteLength = 2;
          } else if (prefix === "###") {
            elementToInsert = "<h4>";
            deleteLength = 3;
          } else if (prefix === ">") {
            elementToInsert = "<blockquote>";
            deleteLength = 1;
          } else if (prefix === "-" || prefix === "*") {
            e.preventDefault();
            node.textContent = text.slice(offset);
            document.execCommand("insertUnorderedList");
            formatApplied = true;
          } else if (prefix === "1.") {
            e.preventDefault();
            node.textContent = text.slice(offset);
            document.execCommand("insertOrderedList");
            formatApplied = true;
          } else if (prefix === "```") {
            e.preventDefault();
            node.textContent = text.slice(3);
            const codeBlockHtml = `<pre class="bg-indigo-950/90 border border-slate-800 text-purple-200 font-mono text-[12.5px] p-5 rounded-xl my-4 overflow-x-auto select-text" style="background-color:#0f172a;" contenteditable="true"><code>// Paste custom script or algorithm code here<br/>const calc = (n) =&gt; n * 2;<br/>console.log("Calculated:", calc(21));</code></pre><p><br/></p>`;
            document.execCommand("insertHTML", false, codeBlockHtml);
            formatApplied = true;
          }
          
          if (elementToInsert) {
            e.preventDefault();
            node.textContent = text.substring(deleteLength);
            
            if (elementToInsert === "<blockquote>") {
              const quoteHtml = `<blockquote class="border-l-4 border-purple-500 bg-slate-50/70 p-4 rounded-r-xl italic my-4 text-slate-700">Write an elegant spotlight quote here...</blockquote><p><br/></p>`;
              document.execCommand("insertHTML", false, quoteHtml);
            } else {
              document.execCommand("formatBlock", false, elementToInsert);
            }
            formatApplied = true;
          }
          
          if (formatApplied) {
            handleEditorInput();
          }
        }
      }
    }
  };

  useEffect(() => {
    if (activeType === "blog" && editorRef.current) {
      const savedDraft = localStorage.getItem("premium_editor_blog_draft");
      const savedTime = localStorage.getItem("premium_editor_blog_draft_time");
      if (savedDraft) {
        editorRef.current.innerHTML = savedDraft;
        setBlogContent(savedDraft);
        if (savedTime) {
          setDraftSavedAt(savedTime);
        }
        // Count words
        const textOnly = editorRef.current.innerText || "";
        const words = textOnly.trim().split(/\s+/).filter(w => w.length > 0);
        setEditorWordCount(words.length);
      } else {
        editorRef.current.innerHTML = blogContent;
      }
      setTimeout(() => {
        try {
          document.execCommand("styleWithCSS", false, "true");
        } catch (err) {
          console.warn("Could not enable styleWithCSS:", err);
        }
      }, 50);
    }
  }, [activeType]);


  const handleCoverImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = await validationService.validateFile(file, "profile");
      if (!validation.isValid) {
        setUploadError(`Cover Upload Error: ${validation.error}`);
        return;
      }
      setUploadError(null);

      try {
        const dataUrl = await uploadService.readAsDataURL(file);
        setCustomCoverImage(dataUrl);
      } catch (err: any) {
        setUploadError(err.message || "Failed reading cover image.");
      }
    }
  };

  const handleBlogFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file) {
        const validation = await validationService.validateFile(file, "any_safe");
        if (!validation.isValid) {
          setUploadError(`Blog File Upload Error: ${validation.error}`);
          return;
        }
        setUploadError(null);

        try {
          const dataUrl = await uploadService.readAsDataURL(file);
          const fileData = {
            name: file.name,
            size: renderingService.formatBytes(file.size),
            type: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
            url: dataUrl
          };
          setBlogUploadedFiles(prev => [...prev, fileData]);
        } catch (err: any) {
          setUploadError(err.message || "Failed reading blog file.");
        }
      }
    }
  };

  const removeBlogFile = (index: number) => {
    setBlogUploadedFiles(prev => prev.filter((_, idx) => idx !== index));
  };

  // Sub-items listings appending handlers
  const addFeatureItem = () => {
    if (!featureInput.trim()) return;
    setProjectFeaturesList(prev => [...prev, featureInput.trim()]);
    setFeatureInput("");
  };

  const removeFeatureItem = (idx: number) => {
    setProjectFeaturesList(prev => prev.filter((_, i) => i !== idx));
  };

  const addTraceItem = () => {
    if (!traceInput.trim()) return;
    setProjectTraceList(prev => [...prev, traceInput.trim()]);
    setTraceInput("");
  };

  const removeTraceItem = (idx: number) => {
    setProjectTraceList(prev => prev.filter((_, i) => i !== idx));
  };

  const addWalkthroughStep = () => {
    if (!stepTitleInput.trim() || !stepContentInput.trim()) return;
    setProjectWalkthroughList(prev => [...prev, { title: stepTitleInput.trim(), content: stepContentInput.trim() }]);
    setStepTitleInput("");
    setStepContentInput("");
  };

  const removeWalkthroughStep = (idx: number) => {
    setProjectWalkthroughList(prev => prev.filter((_, i) => i !== idx));
  };

  const addRequiredAsset = () => {
    if (!assetPathInput.trim()) return;
    setProjectAssetsMock(prev => [...prev, {
      path: assetPathInput.trim(),
      purpose: assetPurposeInput.trim() || "Coursework dependency component",
      type: assetTypeInput || "Requirement",
      size: "Core component"
    }]);
    setAssetPathInput("");
    setAssetPurposeInput("");
  };

  const removeRequiredAsset = (idx: number) => {
    setProjectAssetsMock(prev => prev.filter((_, i) => i !== idx));
  };

  const addMockDocument = () => {
    if (!docTitleInput.trim() || !docFilenameInput.trim()) return;
    setProjectDocumentsMock(prev => [...prev, {
      id: crypto.randomUUID(),
      title: docTitleInput.trim(),
      filename: docFilenameInput.trim(),
      size: "1.2 MB",
      type: docTypeInput
    }]);
    setDocTitleInput("");
    setDocFilenameInput("");
  };

  const removeMockDocument = (id: string) => {
    setProjectDocumentsMock(prev => prev.filter(d => d.id !== id));
  };

  // Safe wrapper submission handler
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);

    const tagsArray = tagsRaw
      .split(",")
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const commonTags = tagsArray.length > 0 ? tagsArray : ["custom", activeType];
    const generatedId = `sub-${crypto.randomUUID()}`;
    const authorName = currentUser.username || "StudentCreator";

    let finalTrinketEmbedUrl = trinketEmbedUrl.trim();

    if (activeType === "turtle") {

      let urlToUse: URL;

      try {
      
        // =========================================
        // CASE 1: USER PASTED IFRAME
        // =========================================
        if (finalTrinketEmbedUrl.toLowerCase().startsWith("<iframe")) {
        
          const match = finalTrinketEmbedUrl.match(/src=["']([^"']+)["']/i);

          if (!match || !match[1]) {
            throw new Error("Invalid iframe");
          }

          urlToUse = new URL(match[1]);

          // Only Trinket iframe embeds allowed
          if (!urlToUse.hostname.includes("trinket.io")) {
          
            setUploadError(
              "Only Trinket iframe embeds are supported."
            );

            setIsSubmitting(false);
            return;
          }

          // Trinket-specific params
          urlToUse.searchParams.set("outputOnly", "true");
          urlToUse.searchParams.set("runOption", "run");
          urlToUse.searchParams.set("start", "result");

          finalTrinketEmbedUrl = urlToUse.toString();
        }

        // =========================================
        // CASE 2: USER PASTED NORMAL URL
        // =========================================
        else {
        
          urlToUse = new URL(finalTrinketEmbedUrl);

          const hostname = urlToUse.hostname;

          // -----------------------------------------
          // TRINKET
          // -----------------------------------------
          if (hostname.includes("trinket.io")) {
          
            urlToUse.searchParams.set("outputOnly", "true");
            urlToUse.searchParams.set("runOption", "run");
            urlToUse.searchParams.set("start", "result");

            finalTrinketEmbedUrl = urlToUse.toString();
          }

          // -----------------------------------------
          // ONECOMPILER
          // -----------------------------------------
          else if (hostname.includes("onecompiler.com")) {
          
            // Keep URL unchanged
            finalTrinketEmbedUrl = urlToUse.toString();
          }

          // -----------------------------------------
          // UNSUPPORTED PROVIDER
          // -----------------------------------------
          else {
          
            setUploadError(
              "Unsupported compiler/embed provider."
            );

            setIsSubmitting(false);
            return;
          }
        }

      } catch (e) {
      
        setUploadError(
          "Please enter a valid Trinket/OneCompiler URL or Trinket iframe."
        );

        setIsSubmitting(false);
        return;
      }
    }

    setTimeout(async () => {
      // 1. Submit matching structures
      if (activeType === "python") {
        if (loadedDraftId) {
          try {
            if (onUpdatePythonCode) {
              await onUpdatePythonCode(loadedDraftId, {
                title: title.trim(),
                description: description.trim() || `Clean program demonstrating basic computational algorithms inside Python ${pythonCategory}.`,
                code: code.trim(),
                difficulty,
                category: pythonCategory,
                status: "pending_review",
                outputProofText: outputProofText.trim()
              });
            } else if (currentUser.isLoggedIn && currentUser.id) {
              await supabaseService.updatePythonCode(loadedDraftId, {
                title: title.trim(),
                description: description.trim() || `Clean program demonstrating basic computational algorithms inside Python ${pythonCategory}.`,
                code: code.trim(),
                difficulty,
                category: pythonCategory,
                status: "pending_review",
                outputProofText: outputProofText.trim()
              }, currentUser.id);
            }
            if (refreshPythonCodes) {
              await refreshPythonCodes();
            }
          } catch (e: any) {
            console.error("Error updating draft in submit:", e);
            setUploadError(e.message || "Failed to update draft components.");
            setIsSubmitting(false);
            return;
          }
        } else {
          try {
            if (currentUser.isLoggedIn && currentUser.id) {
              await supabaseService.createPythonCode(currentUser.id, {
                title: title.trim(),
                description: description.trim() || `Clean program demonstrating basic computational algorithms inside Python ${pythonCategory}.`,
                code: code.trim(),
                difficulty,
                tags: [...commonTags, "sandbox"],
                author: authorName,
                category: pythonCategory,
                outputProofText: outputProofText.trim(),
                status: "pending_review"
              });
            } else if (onAddPythonCode) {
              onAddPythonCode({
                id: generatedId,
                title: title.trim(),
                description: description.trim() || `Clean program demonstrating basic computational algorithms inside Python ${pythonCategory}.`,
                code: code.trim(),
                difficulty,
                tags: [...commonTags, "sandbox"],
                author: authorName,
                category: pythonCategory,
                likes: 0,
                commentsCount: 0,
                outputProofText: outputProofText.trim(),
                uploadedFiles: uploadedFiles.map(f => ({ name: f.name, size: f.size, type: f.type || 'Source', url: '' })),
                status: "pending_review"
              });
            }
            if (refreshPythonCodes) {
              await refreshPythonCodes();
            }
          } catch (e: any) {
            console.error("Error creating python code in submit:", e);
            setUploadError(e.message || "Failed to create python code review submit.");
            setIsSubmitting(false);
            return;
          }
        }
        setAwardedXP(35);
      } 
      else if (activeType === "turtle") {
        if (onAddTurtleSample) {
          onAddTurtleSample({
            id: generatedId,
            title: title.trim(),
            description: description.trim() || `Beautiful generative design made using python's coordinate drawing system.`,
            code: turtleCode.trim(),
            difficulty,
            tags: [...commonTags, "turtle", "generative"],
            author: authorName,
            likes: 0,
            category: turtleCategory,
            proofImage: proofImage || undefined,
            trinketEmbedUrl: finalTrinketEmbedUrl || undefined,
            coordFiles: coordFiles.map(f => ({ name: f.name, size: f.size, type: f.type || 'Dataset', url: '' }))
          });
        }
        setAwardedXP(35);
      } 
      else if (activeType === "project") {
        if (onAddProject) {
          onAddProject({
            id: generatedId,
            title: title.trim(),
            description: description.trim() || `Advanced blueprint orchestration for dynamic workspaces.`,
            difficulty,
            tags: [...commonTags, "blueprint"],
            author: authorName,
            features: projectFeaturesList,
            sourceCode: projectSourceCode.trim(),
            interactivePreviewLog: projectTraceList.length > 0 ? projectTraceList : ["✨ Starting blueprint calculations..."],
            category: projectCategory,
            likes: 0,
            aimOfProject: projectAim.trim(),
            buildTime: projectDuration,
            concepts: projectFeaturesList.length > 0 ? projectFeaturesList : commonTags.map(v => v.charAt(0).toUpperCase() + v.slice(1)),
            steps: projectWalkthroughList,
            assets: projectAssetsMock,
            documents: projectDocumentsMock,
            outputProofImage: proofImage || undefined,
            proofMediaList: proofMediaList,
            sandboxEnabled: sandboxEnabled
          });
        }
        setAwardedXP(45);
      } 
      else if (activeType === "blog") {
        if (onAddBlog) {
          onAddBlog({
            id: generatedId,
            title: title.trim(),
            excerpt: blogExcerpt.trim() || description.trim() || "A structured student writing review.",
            content: blogContent.trim(),
            publicationDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
            author: authorName,
            authorRole: "Student Creator",
            category: blogCategory,
            readTime: blogReadTime || "4 min read",
            tags: [...commonTags, "article"],
            imageColor: blogCoverColor,
            difficulty,
            likes: 0,
            codeSnippet: includeBlogSnippet ? (blogCodeSnippet.trim() || undefined) : undefined,
            customCoverImage: blogCoverColor === "custom_upload" ? (customCoverImage || undefined) : undefined,
            uploadedFiles: blogUploadedFiles.length > 0 ? blogUploadedFiles : undefined
          });
        }
        setAwardedXP(40);
      }

      // Legacy submission backup
      onAddSubmission({
        id: generatedId,
        type: activeType === "blog" ? "python" : (activeType as any),
        title: title.trim(),
        description: description.trim() || blogExcerpt.trim() || "Creative content submission.",
        code: activeType === "project" ? projectSourceCode.trim() : (activeType === "turtle" ? turtleCode.trim() : code.trim()),
        tags: commonTags,
        author: authorName,
        difficulty
      });

      setIsSubmitting(false);
      setSuccess(true);

      // Reset
      resetForm();

      // No automatic redirect since user wants to click a button to proceed.

    }, 1400);
  };

  const uploadInfoMap = {
    python: {
      accentColor: "border-[#5F8F97] text-[#5F8F97]",
      titleLabel: "Python Script Title",
      titlePlaceholder: "E.g. Binary Search Loop, Sieve of Eratosthenes",
      descLabel: "Console Script Summary",
      descPlaceholder: "Describe the logical flow, expected inputs, and computing loops involved in this script...",
      cta: "Submit for Review",
      tip: "Codes are executed directly inside a secure sandbox browser environment. Provide neat standard print proofs!"
    },
    turtle: {
      accentColor: "border-[#FF9B6A] text-[#FF9B6A]",
      titleLabel: "Turtle Masterpiece Title",
      titlePlaceholder: "E.g. Neon Spiral Hexagon, Golden Spiral Tree",
      descLabel: "Artistic Code Summary",
      descPlaceholder: "Describe the patterns, motion, or visual magic your turtle art creates...",
      cta: "Upload Turtle Artwork",
      tip: "The canvas compiles code statement-by-statement. Optimize drawing speeds with turtle.speed(0) or bypass delay limits!"
    },
    project: {
      accentColor: "border-[#5B7085] text-[#5B7085]",
      titleLabel: "System Blueprint Title",
      titlePlaceholder: "E.g. AdventureQuest Inventory Manager, ASCII Matrix Rain",
      descLabel: "System Specification Summary",
      descPlaceholder: "Outline the project architecture, target data classes structures, custom modules, or validations...",
      cta: "Launch Project Blueprint",
      tip: "Projects compile multi-tab views inside the catalog (Aim, Files, walkthrough, and outputs console trace). Customize them thoroughly below!"
    },
    blog: {
      accentColor: "border-purple-500 text-purple-550",
      titleLabel: "Story Title",
      titlePlaceholder: "E.g. Why Class Inheritances Matter: Python Deep Dive",
      descLabel: "Short Subtitle Excerpt",
      descPlaceholder: "Draft a catching 1-2 sentence preview summary that draws reader interest on common grids...",
      cta: "Publish Story",
      tip: "The story platform utilizes clean typesetting frameworks and allows linking a fully runnable code block snippet below!"
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 min-h-screen text-left" id="upload-main-layout">
      
      {/* Refined Header - Spaced & Clean */}
      <div className="border-b border-slate-100 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#5F8F97] text-[10px] font-mono font-bold uppercase tracking-wider">
            <UploadCloud className="w-4 h-4 text-[#5F8F97]" />
            <span>Unified Creator Studio</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Publish Your Work
          </h1>
          <p className="text-slate-400 text-xs max-w-xl font-light">
            Share script templates, turtle geometry sketches, system blueprints, or programming essays with the student community.
          </p>
        </div>

        {/* Compact, clean XP level badge */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs max-w-xs self-start md:self-auto">
          <div className="w-8 h-8 rounded-full bg-[#FF9B6A]/10 text-[#FF9B6A] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div className="text-left leading-none font-sans">
            <span className="text-slate-400 font-mono text-[8px] uppercase tracking-wider block mb-1">Authenticated Creator</span>
            <span className="font-semibold text-xs text-slate-800 block">@{currentUser.username}</span>
            <span className="text-[9px] text-[#5F8F97] font-mono block mt-1">Level {Math.floor(currentUser.xp / 100) + 1} Creator</span>
          </div>
        </div>
      </div>

      {/* SEGMENTED TAB SELECTOR AT THE TOP - Cleaner, Less Heavy */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1 select-none text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
          <div className="flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>01 • Choose Output Content Type</span>
          </div>
          
          {draftSavedAt && (
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100/40 font-normal normal-case flex items-center gap-1">
              <Check className="w-3 h-3 stroke-[3]" />
              <span>Draft saved at {draftSavedAt}</span>
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              id: "python",
              title: "Python Code",
              desc: "Deploy pure executable functions, algorithms, and console loops.",
              accent: "border-[#5F8F97] bg-white",
              ring: "border-[#5F8F97] bg-[#5F8F97]/5 ring-2 ring-[#5F8F97]/10",
              icon: Code,
              color: "text-[#5F8F97]"
            },
            {
              id: "turtle",
              title: "Turtle Art",
              desc: "Publish geometry vectors, spiraling canvases, and fractals.",
              accent: "border-[#FF9B6A] bg-white",
              ring: "border-[#FF9B6A] bg-[#FF9B6A]/5 ring-2 ring-[#FF9B6A]/10",
              icon: Palette,
              color: "text-peach"
            },
            {
              id: "project",
              title: "Launch Project",
              desc: "Build detailed workbooks complete with aims, walkthroughs, and files.",
              accent: "border-[#5B7085]/40 bg-white",
              ring: "border-[#5B7085] bg-[#5B7085]/5 ring-2 ring-[#5B7085]/10",
              icon: Cpu,
              color: "text-[#5B7085]"
            },
            {
              id: "blog",
              title: "Story / Article",
              desc: "Compose deep editorial tutorials, notes sheets, and study cheat-codes.",
              accent: "border-purple-400 bg-white",
              ring: "border-purple-500 bg-purple-50/20 ring-2 ring-purple-500/10",
              icon: BookOpen,
              color: "text-purple-600"
            }
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = activeType === item.id;
            return (
              <button
                key={item.id}
                id={`tab-select-${item.id}`}
                onClick={() => handleTypeChange(item.id as ActiveUploadType)}
                className={`w-full text-left p-4.5 rounded-xl border transition-all duration-200 flex flex-col justify-between h-[135px] cursor-pointer relative ${
                  isSelected ? item.ring : "hover:border-slate-300 border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-8.5 h-8.5 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100 ${item.color}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  
                  {isSelected && (
                    <span className="w-4.5 h-4.5 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[9px]">
                      ✓
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <h4 className="font-semibold text-xs text-slate-800">{item.title}</h4>
                  <p className="text-[10px] text-slate-400 font-light leading-normal">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {success ? (
        <div id="upload-success-notif" className="max-w-xl mx-auto py-12 px-6 flex flex-col items-center justify-center text-center space-y-5 bg-white border border-slate-200 p-8 rounded-3xl shadow-sm relative overflow-hidden animate-fade-in">
          <div className="absolute top-0 left-0 w-full h-[6px] bg-emerald-500"></div>

          <div className="w-14 h-14 bg-emerald-50 rounded-full border border-emerald-100 flex items-center justify-center shadow-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 animate-pulse" />
          </div>
          
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Submitted for Admin Approval!</h3>
            <p className="text-slate-500 text-xs leading-relaxed max-w-sm mx-auto font-light">
              Your submission has been securely added to the validation review pipeline. The system administrator will review, moderate, and publish it manually!
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-[#FF9B6A]/10 text-peach border border-peach/15 px-4 py-2 rounded-full font-mono text-[10px] font-bold leading-none select-none">
            <Zap className="w-3.5 h-3.5 text-peach" />
            <span>XP awarded immediately upon Admin Approval verification!</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-3 w-full">
            <button
              onClick={() => {
                resetForm();
                setSuccess(false);
                setActivePage("dashboard");
              }}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs flex items-center gap-1.5"
              id="btn-go-dash"
            >
              <span>View Dashboard</span>
            </button>
            <button
              onClick={() => {
                resetForm();
                setSuccess(false);
                if (activeType === "python") setActivePage("python");
                else if (activeType === "turtle") setActivePage("turtle");
                else if (activeType === "project") setActivePage("projects");
                else if (activeType === "blog") setActivePage("blogs");
              }}
              className="px-4 py-2.5 bg-[#5F8F97] hover:bg-[#5F8F97]/90 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs"
              id="btn-go-category"
            >
              <span>Explore Section</span>
            </button>
            <button
              onClick={() => {
                resetForm();
                setSuccess(false);
              }}
              className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer transition"
              id="btn-dismiss-upload-suc"
            >
              <span>Create Another</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* =================================================================
              LEFT AREA: REAL-TIME INTERACTIVE MOCKUP / PREVIEW STUDIO 
             ================================================================= */}
          <div className="lg:col-span-4 order-2 space-y-6 lg:sticky lg:top-6">
            <ErrorBoundary name="Live Preview Studio" size="medium">
              {/* Live Preview Label */}
              <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border border-slate-200/60 rounded-xl select-none text-[10px] uppercase font-mono tracking-wider font-bold text-slate-500 shadow-3xs backdrop-blur-xs">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                  <span className="text-slate-700 font-semibold">Live Workspace Preview</span>
                </span>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  activeType === "python" ? "text-[#5F8F97] bg-[#5F8F97]/10" : 
                  activeType === "turtle" ? "text-peach bg-peach/10" : 
                  activeType === "project" ? "text-indigo-600 bg-indigo-50" : 
                  "text-purple-600 bg-purple-50"
                }`}>
                  Interactive Mockup
                </span>
              </div>

            {/* DYNAMIC CARD RENDER - Sleeker, tighter heights */}
            <div className="space-y-4">
              
              {/* Type 1: PYTHON CODE LIVE PREVIEW */}
              {activeType === "python" && (
                <div id="preview-python" className="bg-white border-2 border-[#5F8F97]/30 rounded-3xl p-5.5 shadow-md shadow-[#5F8F97]/5 flex flex-col justify-between text-left relative overflow-hidden transition-all duration-200 ring-4 ring-[#5F8F97]/5">
                  <div className="absolute top-0 left-0 w-full h-[4px] bg-[#5F8F97]"></div>
                  
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 font-mono uppercase bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                        {pythonCategory || "Submittal"}
                      </span>
                      <span className="font-mono text-[#5F8F97] uppercase px-2 py-0.5 rounded-full bg-[#5F8F97]/5 border border-[#5F8F97]/10 font-bold">
                        {difficulty}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-semibold text-slate-900 leading-snug line-clamp-1">
                        {title.trim() || "Dynamic Script Title"}
                      </h4>
                      <p 
                        className="text-slate-400 text-xs mt-1 leading-relaxed line-clamp-2 font-light"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(description.trim() || "Fill in the metadata to preview your explanation card live...") }}
                      />
                    </div>

                    {/* Code block */}
                    <div className="rounded-xl overflow-hidden bg-slate-950 p-3 border border-slate-900 font-mono text-[9px] text-indigo-200 mt-1">
                      <div className="flex justify-between text-slate-505 border-b border-slate-900 pb-1 mb-2">
                        <span>main.py Preview</span>
                        <span>PEP-8</span>
                      </div>
                      <pre className="overflow-x-auto whitespace-pre font-light select-none max-h-20 leading-relaxed font-mono">
                        {code || "# Code content..."}
                      </pre>
                    </div>

                    {/* Output proof */}
                    <div className="bg-slate-900/5 hover:bg-slate-900/[0.08] border border-slate-100 rounded-xl p-3 text-[10px] font-mono text-emerald-700 transition">
                      <div className="text-[8.5px] text-slate-400 uppercase font-bold tracking-wide mb-1">Standard Print Proof:</div>
                      <pre className="whitespace-pre overflow-x-auto font-mono leading-relaxed">{outputProofText || "Process verification successful.\n"}</pre>
                    </div>

                    {/* Attached files */}
                    {uploadedFiles.length > 0 && (
                      <div className="space-y-1 pt-0.5">
                        <span className="font-mono text-[9px] uppercase tracking-wide text-slate-400 block font-bold">Attached scripts:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {uploadedFiles.map((file, i) => (
                            <span key={i} className="text-[10px] bg-slate-50 border border-slate-100 text-slate-600 px-2 py-0.5 rounded-lg flex items-center gap-1 font-mono">
                              <File className="w-3 h-3 text-slate-400" />
                              <span>{file.name}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(tagsRaw ? tagsRaw.split(",") : ["loops", "basics"]).map((t, i) => (
                        <span key={i} className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                          #{t.trim() || "tag"}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-450 font-mono">
                    <span>by @{currentUser.username}</span>
                    <span className="text-[#5F8F97] font-sans font-bold">★ Pure Python</span>
                  </div>
                </div>
              )}

              {/* Type 2: TURTLE ART LIVE PREVIEW */}
              {activeType === "turtle" && (
                <div id="preview-turtle" className="bg-white border-2 border-[#FF9B6A]/30 rounded-3xl p-5.5 shadow-md shadow-[#FF9B6A]/5 flex flex-col justify-between text-left relative overflow-hidden transition-all duration-200 ring-4 ring-[#FF9B6A]/5">
                  <div className="absolute top-0 left-0 w-full h-[4px] bg-[#FF9B6A]"></div>

                  <div className="space-y-3.5">
                    {/* Simulated Neon Fractal Canvas */}
                    <div className="w-full h-40 bg-slate-950 rounded-xl border border-slate-900 flex items-center justify-center relative overflow-hidden select-none">
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,41,59,0.25)_0%,rgba(6,10,22,0.95)_100%)] pointer-events-none" />
                      
                      {proofImage ? (
                        <img 
                          src={proofImage} 
                          alt="Rendered Canvas Geometry Proof" 
                          className="w-full h-full object-cover relative z-10"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="text-center space-y-2 relative z-10 p-3 h-full flex flex-col justify-center items-center">
                          {/* Animated Geometrical spiral */}
                          <div className="relative w-12 h-12 flex items-center justify-center">
                            <div className="absolute w-9 h-9 border border-dashed border-[#FF9B6A]/30 rounded-full animate-spin" style={{ animationDuration: "14s" }}></div>
                            <div className="absolute w-11 h-11 border border-rose-500/10 rotate-45 rounded-lg animate-spin" style={{ animationDuration: "8s" }}></div>
                            <div className="w-3.5 h-3.5 bg-[#FF9B6A]/90 rounded-full rotate-45 animate-pulse"></div>
                          </div>
                          
                          <div>
                            <span className="text-[9px] bg-slate-900 border border-slate-800 text-emerald-400 font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                              Interactive Workspace
                            </span>
                          </div>
                        </div>
                      )}

                      <span className="absolute bottom-2 left-2 text-[8px] font-mono text-slate-400 bg-slate-900/60 px-1.5 py-0.5 rounded">
                        speed(0)
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 font-mono uppercase bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                        {turtleCategory || "Geometry"}
                      </span>
                      <span className="font-mono text-peach uppercase font-bold">
                        {difficulty}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-semibold text-slate-900 leading-snug line-clamp-1">
                        {title.trim() || "Artwork Project Title"}
                      </h4>
                      <p 
                        className="text-slate-400 text-xs mt-1 leading-relaxed line-clamp-2 font-light"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(description.trim() || "Formulate beautiful equations to draw canvas geometry...") }}
                      />
                    </div>

                    {/* code preview */}
                    <div className="rounded-xl overflow-hidden bg-slate-950 p-3 border border-slate-900 font-mono text-[9px] text-[#FF9B6A]/95 mt-1 select-none">
                      <div className="text-slate-600 border-b border-slate-900 pb-1 mb-2 font-mono flex justify-between">
                        <span>turtle_render.py</span>
                        <span>FRACTAL</span>
                      </div>
                      <pre className="overflow-x-auto max-h-16 whitespace-pre leading-relaxed font-light font-mono">
                        {turtleCode || "# Drawing sequence..."}
                      </pre>
                    </div>

                    <div className="p-2.5 bg-amber-500/[0.03] text-slate-500 rounded-xl border border-[#FF9B6A]/10 text-[10px] leading-relaxed">
                      <strong>Geometry System:</strong> Computes coordinates offsets dynamically in bounded loops. forward() and left() vectors utilized.
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>by @{currentUser.username}</span>
                    <span className="text-[#FF9B6A] font-bold">Generative Art</span>
                  </div>
                </div>
              )}

              {/* Type 3: PROJECT BLUEPRINT LIVE PREVIEW */}
              {activeType === "project" && (
                <div id="preview-project" className="bg-white border-2 border-indigo-400/30 rounded-3xl p-5.5 shadow-md shadow-indigo-100 flex flex-col justify-between text-left relative overflow-hidden transition-all duration-200 ring-4 ring-indigo-50">
                  <div className="absolute top-0 left-0 w-full h-[4px] bg-indigo-500"></div>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-indigo-700 uppercase bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded font-bold">
                          {projectCategory || "Sandbox"}
                        </span>
                        <span className="text-slate-300 font-mono">•</span>
                        <span className="text-slate-400 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {projectDuration} build
                        </span>
                      </div>
                      
                      <span className="font-mono bg-slate-50 text-slate-505 border border-slate-100 px-1.5 py-0.5 rounded font-bold">
                        {difficulty}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-semibold text-slate-900 leading-snug line-clamp-1">
                        {title.trim() || "System Blueprint"}
                      </h4>
                      <p 
                        className="text-slate-400 text-xs mt-1 leading-relaxed font-light line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(description.trim() || "Define structured project goals and dynamic modules...") }}
                      />
                    </div>

                    {/* Segmented Workbook simulation */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden bg-white">
                      <div className="bg-slate-50/50 border-b border-slate-100 px-2 py-1.5 flex gap-1.5 overflow-x-auto text-[9px] font-mono leading-none select-none">
                        {[
                          { id: "aim", label: "Objective" },
                          { id: "assets", label: "Assets" },
                          { id: "walkthrough", label: "Steps" },
                          { id: "documents", label: "Docs" },
                          { id: "preview", label: "Shell Log" }
                        ].map((tab) => (
                          <button
                            type="button"
                            key={tab.id}
                            onClick={() => setActivePreviewTab(tab.id as any)}
                            className={`px-1.5 py-1 rounded-md transition whitespace-nowrap cursor-pointer ${
                              activePreviewTab === tab.id ? "bg-slate-900 text-white font-medium" : "text-slate-450 hover:text-slate-900"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="p-3 min-h-[110px] text-[11px] space-y-2 font-light leading-normal select-none">
                        
                        {activePreviewTab === "aim" && (
                          <div className="space-y-1.5 animate-fade-in text-left">
                            <span className="text-[9px] font-mono uppercase text-indigo-600 font-bold tracking-wider block">Aim:</span>
                            <p className="text-slate-500 font-light leading-snug line-clamp-3">{projectAim || "Objective summary."}</p>
                            
                            <div className="space-y-1 mt-1 font-mono text-[9px]">
                              <div className="space-y-0.5 border-l border-indigo-200 pl-2">
                                {projectFeaturesList.slice(0, 2).map((f, i) => (
                                  <div key={i} className="text-slate-400 line-clamp-1">
                                    • {f}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {activePreviewTab === "assets" && (
                          <div className="space-y-1.5 animate-fade-in text-left font-sans">
                            <span className="text-[9px] font-mono uppercase text-indigo-600 font-bold block">Assets Mapping:</span>
                            <div className="space-y-1">
                              {projectAssetsMock.map((asset, i) => (
                                <div key={i} className="p-1.5 border border-slate-100 rounded-lg bg-slate-50/20 flex justify-between items-center text-[10px]">
                                  <div className="truncate pr-1">
                                    <code className="text-[8.5px] bg-slate-150 text-indigo-800 px-1 rounded font-mono truncate block max-w-[140px]">{asset.path}</code>
                                  </div>
                                  <span className="text-[8.5px] font-mono text-slate-400 shrink-0">{asset.size}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {activePreviewTab === "walkthrough" && (
                          <div className="space-y-1.5 animate-fade-in text-left">
                            <span className="text-[9px] font-mono uppercase text-indigo-600 font-bold block">Course Steps:</span>
                            <div className="space-y-1 max-h-24 overflow-y-auto">
                              {projectWalkthroughList.map((step, i) => (
                                <div key={i} className="p-1 px-1.5 border border-slate-50 bg-slate-50/20 rounded-md">
                                  <h5 className="font-semibold text-slate-700 text-[10px]">0{i+1} • {step.title}</h5>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {activePreviewTab === "documents" && (
                          <div className="space-y-1.5 animate-fade-in text-left font-sans">
                            <span className="text-[9px] font-mono uppercase text-indigo-600 font-bold block">Resource Guides:</span>
                            <div className="space-y-1">
                              {projectDocumentsMock.map((doc, i) => (
                                <div key={i} className="p-1 px-2 border border-slate-100 rounded-lg bg-slate-50/20 flex items-center justify-between text-[10px]">
                                  <span className="font-semibold text-slate-700 truncate max-w-[140px]">{doc.title}</span>
                                  <span className="text-[8.5px] font-mono text-slate-400 shrink-0">{doc.size}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {activePreviewTab === "preview" && (
                          <div className="space-y-1 animate-fade-in text-left">
                            <span className="text-[9px] font-mono uppercase text-[#FF9B6A] font-bold block">Execution outputs preview:</span>
                            <div className="p-2 bg-slate-900 text-emerald-400 font-mono text-[9px] rounded-lg space-y-0.5 max-h-20 overflow-y-auto">
                              {projectTraceList.map((trace, i) => (
                                <p key={i} className="font-mono truncate">{trace}</p>
                              ))}
                            </div>
                          </div>
                        )}

                      </div>
                    </div>

                    {proofImage && (
                      <div className="space-y-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block">Screenshots proof:</span>
                        <div className="w-full h-20 rounded-xl overflow-hidden border border-slate-100 relative">
                          <img src={proofImage} alt="Uploaded demo proof" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-[9px] uppercase font-mono text-slate-400">
                    <span>by @{currentUser.username}</span>
                    <span>Systems Architect</span>
                  </div>
                </div>
              )}

              {/* Type 4: BLOG / STORY LIVE PREVIEW */}
              {activeType === "blog" && (
                <div id="preview-blog" className="bg-white border-2 border-purple-400/30 rounded-3xl overflow-hidden shadow-md shadow-purple-100 flex flex-col justify-between text-left transition duration-200 ring-4 ring-purple-50/50">
                  
                  {/* Styled editorial banner */}
                  <div className={`p-5 ${blogCoverColor} flex flex-col justify-between min-h-[95px] border-b border-slate-100/50 relative overflow-hidden`}>
                    <div className="absolute top-2.5 right-2.5 bg-white/90 text-slate-800 border border-slate-100/40 px-2 py-0.5 rounded-full font-mono text-[8px] font-bold">
                      {blogReadTime || "4 min"}
                    </div>

                    <span className="text-[9px] font-mono text-indigo-700 uppercase tracking-widest block font-bold mb-1">
                      {blogCategory || "concepts"}
                    </span>
                    
                    <h4 className="font-semibold text-slate-900 text-base leading-tight tracking-tight">
                      {title.trim() || "Dynamic Article Title"}
                    </h4>
                  </div>

                  <div className="p-5 space-y-3.5">
                    <p className="text-slate-700 italic font-serif text-xs leading-relaxed pb-2 border-b border-dashed border-slate-100">
                      {blogExcerpt.trim() || "Enter catching subtitle summary highlights..."}
                    </p>

                    <div className="max-h-32 overflow-y-auto text-slate-500 text-xs space-y-1.5 font-sans leading-relaxed">
                      <div className="font-mono text-[8.5px] uppercase tracking-wider text-slate-400 font-bold">Concept Story preview:</div>
                      
                      <style>{`
                        .blog-preview-rich-content img {
                          max-width: 100%;
                          height: auto;
                          border-radius: 0.375rem;
                          display: block;
                          margin: 0.5rem auto;
                          max-height: 80px;
                          object-fit: contain;
                        }
                        .blog-preview-rich-content h2, .blog-preview-rich-content h3 {
                          font-weight: 700;
                          color: #0f172a;
                          margin-top: 0.5rem;
                          margin-bottom: 0.25rem;
                        }
                        .blog-preview-rich-content p {
                          margin-bottom: 0.5rem;
                        }
                        .blog-preview-rich-content ul, .blog-preview-rich-content ol {
                          padding-left: 1rem;
                          margin-bottom: 0.5rem;
                        }
                      `}</style>

                      {(() => {
                        const parsedContent = renderTiptapContent(blogContent);
                        const isHtml = /<[a-z][\s\S]*>/i.test(parsedContent) || parsedContent.includes("<img") || parsedContent.includes("</");
                        if (isHtml) {
                          return (
                            <div 
                              className="blog-preview-rich-content text-slate-500 font-light text-[11px] leading-relaxed"
                              dangerouslySetInnerHTML={{ __html: sanitizeHtml(parsedContent) }}
                            />
                          );
                        }
                        return (
                          <p className="whitespace-pre-line text-slate-500 font-light text-[11px] leading-relaxed">
                            {blogContent || "Content details..."}
                          </p>
                        );
                      })()}
                    </div>

                    {blogCodeSnippet.trim() && (
                      <div className="rounded-xl overflow-hidden bg-slate-950 p-3 border border-slate-900 font-mono text-[9px] text-emerald-400">
                        <pre className="overflow-x-auto whitespace-pre leading-relaxed font-light font-mono">{blogCodeSnippet}</pre>
                      </div>
                    )}

                    <div className="flex items-center gap-2.5 border-t border-slate-50 pt-3">
                      <span className="w-7 h-7 rounded-full bg-slate-900 text-[#FF9B6A] text-[10px] font-bold flex items-center justify-center font-mono">
                        {currentUser.username ? currentUser.username[0].toUpperCase() : "S"}
                      </span>
                      <div>
                        <span className="text-xs font-semibold text-slate-800 block">@{currentUser.username}</span>
                        <span className="text-[9px] text-slate-400 font-mono block">Student Author</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ErrorBoundary>

            
          </div>

          {/* =================================================================
              RIGHT AREA: ADAPTING FORM WORKSPACE
             ================================================================= */}
          <div className="lg:col-span-8 order-1">
            <ErrorBoundary name="Upload Studio Form" size="large">
              <div className="relative">
              <div className="bg-white border border-slate-200/60 p-6 md:p-8 rounded-2xl space-y-6 shadow-sm">
                
                {/* ADAPTIVE FORM HEADER */}
                <div className={`p-4 rounded-xl border flex items-center gap-4 transition-all duration-300 ${
                  activeType === "python" ? "bg-[#5F8F97]/5 border-[#5F8F97]/20 shadow-xs shadow-[#5F8F97]/5" : 
                  activeType === "turtle" ? "bg-[#FF9B6A]/5 border-[#FF9B6A]/20 shadow-xs shadow-[#FF9B6A]/5" : 
                  activeType === "project" ? "bg-[#5B7085]/5 border-[#5B7085]/20 shadow-xs shadow-[#5B7085]/5" : 
                  "bg-purple-50/30 border-purple-200/60 shadow-xs shadow-purple-100/15"
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 ${
                    activeType === "python" ? "text-[#5F8F97] bg-white border border-[#5F8F97]/20" : 
                    activeType === "turtle" ? "text-peach bg-white border border-[#FF9B6A]/20" : 
                    activeType === "project" ? "text-[#5B7085] bg-white border border-[#5B7085]/20" : 
                    "text-purple-600 bg-white border border-purple-200"
                  }`}>
                    {activeType === "python" && <Code className="w-5 h-5" />}
                    {activeType === "turtle" && <Palette className="w-5 h-5" />}
                    {activeType === "project" && <Cpu className="w-5 h-5" />}
                    {activeType === "blog" && <BookOpen className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                        activeType === "python" ? "text-[#5F8F97]" : 
                        activeType === "turtle" ? "text-peach" : 
                        activeType === "project" ? "text-[#5B7085]" : 
                        "text-purple-600"
                      }`}>
                        Unified Studio • {activeType.toUpperCase()} SCHEMA
                      </h2>
                      <span className={`animate-pulse w-1.5 h-1.5 rounded-full shrink-0 ${
                        activeType === "python" ? "bg-[#5F8F97]" : 
                        activeType === "turtle" ? "bg-[#FF9B6A]" : 
                        activeType === "project" ? "bg-[#5B7085]" : 
                        "bg-purple-500"
                      }`} />
                    </div>
                     <p className="text-[10px] text-slate-500 font-light mt-0.5">Specify script categories, parameters, validation triggers, and content.</p>
                  </div>
                </div>

                {/* CLOUD DRAFTS WORKSPACE PANELS */}
                {activeType === "python" && currentUser.isLoggedIn && (
                  <div className="space-y-4 animate-fade-in text-left">
                    {/* Active Draft Alert / Header Banner */}
                    {loadedDraftId ? (
                      <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 font-mono mt-0.5">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-amber-900 leading-tight">Opened Draft: "{title || 'Untitled'}"</h4>
                            <p className="text-[10px] text-amber-800 font-light mt-0.5">
                              Saving will update this draft. Publishing registers it in global catalogs.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-end md:self-center">
                          <button
                            type="button"
                            onClick={handleStartFresh}
                            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-350 rounded-lg text-[9.5px] font-bold tracking-tight transition cursor-pointer select-none"
                          >
                            New Draft / Start Fresh
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-slate-50 border border-slate-100/80 rounded-2xl flex items-center justify-between gap-3 text-[10px]">
                        <p className="text-slate-500 font-light">
                          💡 You are working on a new Python script. Click <span className="font-semibold text-slate-755">"Save Draft"</span> at any point to save your work.
                        </p>
                      </div>
                    )}

                    {/* Feedback Messages */}
                    {draftActionFeedback && (
                      <div className={`p-3 rounded-xl text-[10.5px] font-semibold font-mono animate-fade-in ${
                        draftActionFeedback.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}>
                        {draftActionFeedback.type === "success" ? "✓" : "⚠️"} {draftActionFeedback.message}
                      </div>
                    )}

                    {/* Other Saved Drafts List Panel */}
                    {userDrafts.length > 0 && (
                      <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider">
                            Your Saved Drafts ({userDrafts.length})
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-light leading-snug">
                          Click to resume editing any draft, or click the delete button to remove it.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                          {userDrafts.map((d: any) => (
                            <div
                              key={d.id}
                              className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                                loadedDraftId === d.id
                                  ? "bg-amber-50/40 border-amber-300 shadow-3xs"
                                  : "bg-white hover:bg-slate-50 border-slate-200"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setTitle(d.title || "");
                                  setDescription(d.description || "");
                                  setCode(d.code || "");
                                  setDifficulty(d.difficulty || "Beginner");
                                  setPythonCategory(d.category || "Basics");
                                  setOutputProofText(d.outputProofText || "");
                                  setStatus("draft");
                                  setLoadedDraftId(d.id);
                                  setDraftActionFeedback({
                                    type: "success",
                                    message: `Switched workspace to draft: "${d.title}".`
                                  });
                                }}
                                className="flex-1 min-w-0 text-left cursor-pointer"
                              >
                                <span className="font-bold text-slate-800 text-[11px] block truncate text-left">
                                  {d.title || "Untitled Draft"}
                                </span>
                                <span className="text-[8.5px] font-mono text-slate-400 block mt-0.5 text-left">
                                  {d.category || "Basics"} • {d.difficulty}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDraftDirectly(d.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                title="Delete draft"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-6 font-sans text-xs text-slate-800" id="creator-workspace-form">
                  
                  {activeType !== "project" && (
                    <>
                      {/* GROUP 1: CORE CATEGORY & DIFFICULTY LEVEL INFORMATION */}
                      <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl space-y-4">
                    <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-wider block">01 • Content Classification</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Dynamic selectors matching Categories */}
                      <div className="space-y-1.5 text-left">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                          Category Classification <span className="text-red-500">*</span>
                        </label>
                        
                        {activeType === "python" && (
                          <select
                            value={pythonCategory}
                            onChange={(e) => setPythonCategory((e.target as HTMLSelectElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition"
                          >
                            {pythonCategories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        )}

                        {activeType === "turtle" && (
                          <select
                            value={turtleCategory}
                            onChange={(e) => setTurtleCategory((e.target as HTMLSelectElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-peach bg-white transition"
                          >
                            {turtleCategories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        )}

                        {(activeType as string) === "project" && (
                          <select
                            value={projectCategory}
                            onChange={(e) => setProjectCategory((e.target as HTMLSelectElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-indigo-500 bg-white transition"
                          >
                            {projectCategories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        )}

                        {activeType === "blog" && (
                          <select
                            value={blogCategory}
                            onChange={(e) => setBlogCategory((e.target as HTMLSelectElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-purple-500 bg-white transition"
                          >
                            {blogCategories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Difficulty Selection */}
                      <div className="space-y-1.5 text-left">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                          Difficulty Range <span className="text-red-500">*</span>
                        </label>
                        <select
                           value={difficulty}
                          onChange={(e) => setDifficulty((e.target as HTMLSelectElement).value as DifficultyLevel)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-indigo-500 bg-white transition"
                        >
                          <option value="Beginner">Beginner Level</option>
                          <option value="Intermediate">Intermediate Level</option>
                          <option value="Advanced">Advanced Architecture</option>
                        </select>
                      </div>
                    </div>

                    {/* PROJECT-SPECIFIC EXTRA FIELDS */}
                    {(activeType as string) === "project" && (
                      <div className="space-y-1.5 text-left animate-fade-in pt-1">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                          Duration of Project Build (Estimate Working Hours) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="E.g. 1.5 Hours, 2.5 Hours, 1 Day"
                          value={projectDuration}
                          onChange={(e) => setProjectDuration((e.target as HTMLInputElement).value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-indigo-500 transition"
                        />
                      </div>
                    )}

                    {/* BLOG-SPECIFIC EXTRA CORE FIELDS */}
                    {activeType === "blog" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                        <div className="space-y-1.5 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                            Estimated Reading Time <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="E.g. 4 min read, 10 min read"
                            value={blogReadTime}
                            onChange={(e) => setBlogReadTime((e.target as HTMLInputElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-purple-500 transition-all"
                          />
                        </div>

                        <div className="space-y-1.5 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                            Cover Shimmer Gradient Style <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={blogCoverColor}
                            onChange={(e) => setBlogCoverColor((e.target as HTMLSelectElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-purple-500 bg-white transition-all"
                          >
                            {coverColors.map((col) => (
                              <option key={col.value} value={col.value}>{col.label}</option>
                            ))}
                            <option value="custom_upload">🖼️ Upload Custom Cover Image...</option>
                          </select>

                          {blogCoverColor === "custom_upload" && (
                            <div className="mt-2 p-3 bg-purple-50/50 border border-purple-100 rounded-xl space-y-2 text-left animate-fade-in">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono text-purple-600 uppercase font-black">Cover Image Source</span>
                                {customCoverImage && (
                                  <button 
                                    type="button" 
                                    onClick={() => { setCustomCoverImage(null); if (coverImageInputRef.current) (coverImageInputRef.current as any).value = ""; }}
                                    className="text-red-500 hover:text-red-700 text-[9px] font-bold"
                                  >
                                    Remove Preview
                                  </button>
                                )}
                              </div>
                              
                              {!customCoverImage ? (
                                <div 
                                  onClick={() => (coverImageInputRef.current as any)?.click()}
                                  className="border border-dashed border-purple-200 hover:border-purple-400 p-3 bg-white rounded-lg text-center cursor-pointer transition flex flex-col items-center justify-center gap-1"
                                >
                                  <UploadCloud className="w-4 h-4 text-purple-400" />
                                  <span className="text-[10px] font-semibold text-slate-600">Select Custom Cover Image</span>
                                  <span className="text-[8px] text-slate-400">Accepts PNG, JPG, GIF, WebP</span>
                                </div>
                              ) : (
                                <div className="relative rounded-lg overflow-hidden border border-purple-100 h-20 bg-slate-900 group">
                                  <img src={customCoverImage} alt="Custom cover preview" className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200">
                                    <button 
                                      type="button"
                                      onClick={() => (coverImageInputRef.current as any)?.click()}
                                      className="px-2 py-1 bg-white text-slate-900 text-[9px] font-bold rounded shadow-sm"
                                    >
                                      Change Cover
                                    </button>
                                  </div>
                                </div>
                              )}
                              
                              <input 
                                type="file" 
                                ref={coverImageInputRef}
                                onChange={handleCoverImageUpload}
                                accept="image/*"
                                className="hidden"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* GROUP 2: CORE TITLE & EXCERPTS / SUMMARIES */}
                  <div className="space-y-1.5 text-left">
                    <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider flex justify-between font-mono">
                      <span>{uploadInfoMap[activeType].titleLabel} <span className="text-red-500">*</span></span>
                      <span className="text-slate-400 font-normal lowercase">Max 80 chars</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder={uploadInfoMap[activeType].titlePlaceholder}
                      value={title}
                      onChange={(e) => setTitle((e.target as HTMLInputElement).value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5F8F97] transition"
                    />
                  </div>

                  {/* Adaptive descriptions summaries fields */}
                  {activeType === "blog" ? (
                    <div className="space-y-1.5 text-left animate-fade-in bg-purple-500/[0.02] p-4 rounded-xl border border-purple-100/50">
                      <label className="font-semibold text-purple-900 text-[10px] uppercase block tracking-wider font-mono">
                        Story Summary <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        placeholder={uploadInfoMap[activeType].descPlaceholder}
                        value={blogExcerpt}
                        onChange={(e) => setBlogExcerpt((e.target as HTMLTextAreaElement).value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-light text-slate-800 outline-none focus:border-purple-400 resize-none leading-relaxed transition"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-left">
                      <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                        {(activeType as string) === "project" ? "Summary of the Project Blueprint" : uploadInfoMap[activeType].descLabel} <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder={uploadInfoMap[activeType].descPlaceholder}
                        value={description}
                        onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 outline-none focus:border-[#5F8F97] resize-none leading-relaxed transition font-light"
                      />
                    </div>
                  )}

                  {/* Search Tags raw keywords */}
                  <div className="space-y-1.5 text-left">
                    <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider flex justify-between font-mono">
                      <span>Ecosystem Keywords (Comma Separated)</span>
                    </label>
                    <input
                      type="text"
                      placeholder={activeType === "python" ? "E.g. arrays, variables, calculations" : activeType === "turtle" ? "E.g. recursive, spirals, trigonometry" : (activeType as string) === "project" ? "E.g. classes, games, collections" : "E.g. philosophy, clean-code, memory"}
                      value={tagsRaw}
                      onChange={(e) => setTagsRaw((e.target as HTMLInputElement).value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5F8F97] transition"
                    />
                  </div>

                  {/* GROUP 3: CONTENT / ARTICLE STORY MARKDOWN / SOURCE CODE block */}
                  <div className="space-y-4">
                    {activeType === "blog" && (
                      <div className="space-y-4 text-left animate-fade-in relative">
                        <div className="space-y-2.5 animate-fade-in relative">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                            <span className="flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                              <span>Premium Notion-Style Creator Workspace <span className="text-red-500">*</span></span>
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Word Count Indicator */}
                              <span className="bg-slate-200/65 text-slate-700 font-mono text-[9px] px-2 py-0.5 rounded-md font-bold">
                                {editorWordCount} WORDS
                              </span>
                              
                              {/* Real-time sync auto-saved status */}
                              <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold tracking-normal uppercase transition-colors duration-200 ${
                                editorAutoSaveStatus === "saving" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                                editorAutoSaveStatus === "saved" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                                "bg-slate-100 text-slate-500 border border-slate-200"
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  editorAutoSaveStatus === "saving" ? "bg-amber-400 animate-pulse" :
                                  editorAutoSaveStatus === "saved" ? "bg-emerald-500" : "bg-slate-400"
                                }`} />
                                {editorAutoSaveStatus === "saving" ? "Saving progress..." : 
                                 editorAutoSaveStatus === "saved" ? `Changes saved at ${draftSavedAt || "recently"}` : "Unsaved edits"}
                              </span>

                              {/* Reset Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (!clearDraftConfirm) {
                                    setClearDraftConfirm(true);
                                    setTimeout(() => setClearDraftConfirm(false), 4400);
                                  } else {
                                    localStorage.removeItem("premium_editor_blog_draft");
                                    localStorage.removeItem("premium_editor_blog_draft_time");
                                    setBlogContent("");
                                    setEditorWordCount(0);
                                    setEditorAutoSaveStatus("unsaved");
                                    setClearDraftConfirm(false);
                                  }
                                }}
                                className={`font-sans text-[9px] font-bold px-2.5 py-0.5 rounded-md cursor-pointer transition border ${
                                  clearDraftConfirm
                                    ? "bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 animate-pulse"
                                    : "bg-red-50 hover:bg-red-100 text-red-650 hover:text-red-750 border-red-200/50"
                                 }`}
                               >
                                 {clearDraftConfirm ? "⚠️ Click Again to Confirm Reset" : "Clear Draft"}
                               </button>
                            </div>
                          </label>

                          <ErrorBoundary name="TipTap Blog Editor" size="medium">
                            <TipTapBlogEditor
                              initialContent={blogContent}
                              onUpdateContent={(htmlOrJson, textOnly) => {
                                setBlogContent(htmlOrJson);
                                // Count words
                                const words = textOnly.trim().split(/\s+/).filter((w) => w.length > 0);
                                setEditorWordCount(words.length);

                                // Save draft to localStorage
                                setEditorAutoSaveStatus("saving");
                                if (autoSaveTimerRef.current) {
                                  clearTimeout(autoSaveTimerRef.current);
                                }
                                autoSaveTimerRef.current = setTimeout(() => {
                                  localStorage.setItem("premium_editor_blog_draft", htmlOrJson);
                                  const saveTime = new Date().toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit"
                                  });
                                  localStorage.setItem("premium_editor_blog_draft_time", saveTime);
                                  setEditorAutoSaveStatus("saved");
                                  setDraftSavedAt(saveTime);
                                }, 1100);
                              }}
                              draftSavedAt={draftSavedAt}
                              editorAutoSaveStatus={editorAutoSaveStatus}
                              onClearDraft={() => {
                                setBlogContent("");
                                setEditorWordCount(0);
                                localStorage.removeItem("premium_editor_blog_draft");
                                localStorage.removeItem("premium_editor_blog_draft_time");
                                setEditorAutoSaveStatus("unsaved");
                              }}
                            />
                          </ErrorBoundary>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-purple-50/50 border border-purple-100/50 p-2.5 rounded-xl text-[9px] text-purple-750 select-none">
                            <span className="flex items-center gap-1.5 font-light">
                              <Sparkles className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
                              <span><strong>PRO TIP:</strong> Feel free to write directly above! You can also paste screenshots or drag-and-drop image files anywhere on the editing canvas for inline embeds.</span>
                            </span>
                          </div>
                        </div>

                        {/* Point 3: Optional file upload section below Full Story Narrative */}
                        <div className="p-4 bg-purple-500/[0.01] border border-purple-100/50 rounded-xl space-y-2.5">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                            Optional Attached Downloadable Resources
                          </label>
                          
                          <div 
                            onClick={() => blogFilesInputRef.current?.click()}
                            className="border border-dashed border-slate-200 hover:border-purple-400 p-4 bg-white rounded-xl text-center cursor-pointer transition flex flex-col items-center justify-center gap-1.5 shadow-2xs group"
                          >
                            <UploadCloud className="w-5 h-5 text-purple-400 group-hover:text-purple-600 transition-colors" />
                            <span className="text-[10px] font-semibold text-slate-600">Select files (PDF, ZIP, TXT, PY, JSON, PNG, etc.)</span>
                            <span className="text-[8.5px] text-slate-400">Security Guard Active • Scripting/Executable installers are forbidden</span>
                          </div>

                          <input 
                            type="file"
                            ref={blogFilesInputRef}
                            onChange={handleBlogFileUpload}
                            multiple
                            className="hidden"
                          />

                          {blogUploadedFiles.length > 0 && (
                            <div className="space-y-1.5 pt-1.5">
                              <span className="text-[9px] font-mono font-bold uppercase text-slate-400">Attached files ({blogUploadedFiles.length})</span>
                              <div className="space-y-1.5">
                                {blogUploadedFiles.map((f, index) => (
                                  <div key={index} className="flex justify-between items-center bg-white border border-slate-100 p-2 rounded-lg text-slate-700 shadow-3xs">
                                    <div className="flex items-center gap-2 truncate">
                                      <div className="bg-purple-100 text-purple-700 font-mono text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">{f.type}</div>
                                      <span className="text-[10px] font-medium truncate max-w-[140px] sm:max-w-xs">{f.name}</span>
                                      <span className="text-[8.5px] text-slate-400 font-mono">{f.size}</span>
                                    </div>
                                    <button 
                                      type="button" 
                                      onClick={() => removeBlogFile(index)}
                                      className="text-red-500 hover:text-red-700 text-[9px] font-bold pl-2 cursor-pointer shrink-0"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Point 1: Keep code snippet toggle option for blog */}
                    {activeType === "blog" && (
                      <div className="flex items-center gap-3 bg-purple-50/20 p-3.5 rounded-xl border border-purple-100/50 text-left">
                        <button
                          type="button"
                          onClick={() => setIncludeBlogSnippet(!includeBlogSnippet)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            includeBlogSnippet ? "bg-purple-600" : "bg-slate-200"
                          }`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                            includeBlogSnippet ? "translate-x-5" : "translate-x-0"
                          }`} />
                        </button>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold font-mono uppercase text-slate-700">Add Accompanying Code / Image Snippet</span>
                          <span className="text-[8.5px] text-slate-400 font-light">Enable if you require writing specific python/markup structures at the bottom of the blog.</span>
                        </div>
                      </div>
                    )}

                    {/* Editor view */}
                    {(activeType !== "blog" || includeBlogSnippet) && (
                      <div className="space-y-2 text-left animate-fade-in">
                        <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                          <span>
                            {activeType === "python" && <>Python Code Editor <span className="text-red-500">*</span></>}
                            {activeType === "turtle" && <>Turtle PyScript Editor <span className="text-red-500">*</span></>}
                            {(activeType as string) === "project" && <>Blueprint PySource Editor <span className="text-red-500">*</span></>}
                            {activeType === "blog" && "Accompanying Code/Image snippet"}
                          </span>
                          <span>main.py Standard</span>
                        </div>

                        <div className="rounded-xl overflow-hidden bg-slate-950 p-4 border border-slate-900 shadow-xs relative">
                          <textarea
                            required={activeType !== "blog"}
                            rows={9}
                            className="w-full bg-transparent border-0 outline-none text-slate-200 font-mono text-[11px] leading-relaxed font-normal"
                            spellCheck={false}
                            placeholder={
                              activeType === "python" 
                                ? "# Write execution functions below"
                                : activeType === "turtle"
                                  ? "# Write spiral equations speeds below"
                                  : "class AssetLoader:\n    pass"
                            }
                            value={
                              activeType === "python" 
                                ? code 
                                : activeType === "turtle"
                                  ? turtleCode
                                  : (activeType as string) === "project"
                                    ? projectSourceCode
                                    : blogCodeSnippet
                            }
                            onChange={(e) => {
                              const v = (e.target as HTMLTextAreaElement).value;
                              if (activeType === "python") setCode(v);
                              else if (activeType === "turtle") setTurtleCode(v);
                              else if ((activeType as string) === "project") setProjectSourceCode(v);
                              else setBlogCodeSnippet(v);
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {activeType === "turtle" && (
                      <div className="mt-6">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                          Trinket Embedded URL <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-2 bg-slate-950 p-3 rounded-xl border border-slate-900 border-l-orange-500 border-l-4">
                          <input
                            type="text"
                            className="w-full bg-transparent outline-none text-slate-200 font-mono text-[11px]"
                            placeholder='<iframe ... > or https://trinket.io/embed/python/... '
                            value={trinketEmbedUrl}
                            onChange={(e) => setTrinketEmbedUrl((e.target as HTMLInputElement).value)}
                          />
                        </div>
                        <p className="mt-2 text-[10px] text-slate-500 font-light flex items-start gap-1.5 leading-relaxed">
                          <Zap className="w-3 h-3 text-orange-500 mt-[1px]" />

                          <span className="text-orange-500">
                            Ensure your code is fully tested and running correctly in{" "}

                            <a
                              href="https://trinket.io/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline text-orange-400 hover:text-orange-300 transition-colors"
                            >
                              Trinket.io
                            </a>

                            . Then click{" "}

                            <strong className="text-orange-300">
                              Share → Embed
                            </strong>

                            {" "}and paste the generated embed URL or iframe here.
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* =================================================================
                      GROUP 4: CONTENT TYPE SPECIFIC WORKSPACE EXTENSIONS
                     ================================================================= */}
                  
                  {/* Extension A: PYTHON EXECUTIONS PROOFS AND FILE UPLOADERS */}
                  {activeType === "python" && (
                    <div className="p-4 bg-slate-50/40 border border-slate-100 rounded-xl space-y-4 animate-fade-in text-left">
                      <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-wider block">02 • Evidence & Assets</span>
                      
                      <div className="space-y-1.5 text-left">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                          Successful Execution Output proof <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          required
                          rows={2}
                          placeholder="Process finished with exit code 0"
                          value={outputProofText}
                          onChange={(e) => setOutputProofText((e.target as HTMLTextAreaElement).value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-mono text-[10px] text-emerald-700 outline-none focus:border-[#5F8F97] resize-none"
                        />
                      </div>

                      {/* File select drag box */}
                      <div className="space-y-2">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                          Upload Supporting Datasets
                        </label>
                        
                        <div 
                          className={`border border-dashed rounded-lg p-4 text-center cursor-pointer relative bg-white transition-all ${
                            dragActive ? "border-[#5F8F97] bg-[#5F8F97]/5" : "border-slate-200 hover:border-[#5F8F97]"
                          }`}
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={(e) => handleDrop(e, "sources")}
                          onClick={() => (sourceFilesInputRef.current as any)?.click()}
                        >
                          <input 
                            type="file" 
                            ref={sourceFilesInputRef}
                            className="hidden" 
                            onChange={(e) => handleManualFileChange(e, "sources")}
                          />
                          <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                          <span className="text-[10px] font-semibold text-slate-700 block">Drag & drop CSV files, notebooks, or scripts here</span>
                        </div>

                        {/* List current files uploaded */}
                        {uploadedFiles.length > 0 && (
                          <div className="space-y-1 pt-1">
                            <div className="flex flex-col gap-1">
                              {uploadedFiles.map((file, i) => (
                                <div key={i} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100 text-[10px]">
                                  <span className="font-semibold text-slate-700">{file.name}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 font-mono text-[9px]">{file.size}</span>
                                    <button 
                                      type="button"
                                      onClick={() => setUploadedFiles(prev => prev.filter((_, idx) => idx !== i))}
                                      className="text-red-500 hover:text-red-700 font-mono font-bold"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Extension B: TURTLE CANVAS OUTPUTS PROOF AND MATH EQUATIONS */}
                  {activeType === "turtle" && (
                    <div className="p-4 bg-slate-50/40 border border-slate-100 rounded-xl space-y-4 animate-fade-in text-left">
                      <span className="text-[9px] font-mono text-slate-400 uppercase font-bold tracking-wider block">02 • Graphic Sandbox Evidence</span>
                      
                      {uploadError && activeType === "turtle" && (
                        <div className="p-3 bg-red-50/70 border border-red-150 text-red-700 rounded-xl text-[10px] font-mono leading-relaxed flex items-start gap-2 animate-fade-in my-2">
                          <span className="font-bold text-red-650 shrink-0">⚠️</span>
                          <div className="flex-1 text-left">
                            <span className="font-bold block text-red-855">Turtle Upload Validation Error</span>
                            <span>{uploadError}</span>
                          </div>
                          <button type="button" onClick={() => setUploadError(null)} className="text-red-500 hover:text-red-700 font-bold ml-1 text-xs px-1">✕</button>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                          Canvas Render Proof Screenshot (Required) <span className="text-red-500">*</span>
                        </label>

                        <div 
                          className={`border border-dashed rounded-lg p-4 text-center cursor-pointer bg-white transition-all ${
                            dragActive ? "border-peach bg-[#FF9B6A]/5" : "border-slate-200 hover:border-peach"
                          }`}
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={(e) => handleDrop(e, "proof")}
                          onClick={() => (imageInputRef.current as any)?.click()}
                        >
                          <input 
                            type="file" 
                            ref={imageInputRef}
                            accept="image/*"
                            className="hidden" 
                            onChange={(e) => handleManualFileChange(e, "proof")}
                          />
                          <Palette className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                          
                          {proofImage ? (
                            <div>
                              <span className="text-[10px] text-emerald-600 font-bold block">✓ Snapshot Loaded Successfully</span>
                              <span className="text-[9px] text-slate-400 block font-light mt-0.5">Click box to replace screenshot</span>
                            </div>
                          ) : (
                            <div>
                              <span className="text-[10px] text-slate-700 font-semibold block">Drag and drop render proof snap or click to browse</span>
                            </div>
                          )}
                        </div>

                        {proofImage && (
                          <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between gap-3 animate-fade-in text-[10.5px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <img src={proofImage.startsWith("data:") ? proofImage : "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=80&q=80"} className="w-8 h-8 rounded-md object-cover border border-slate-100 shrink-0" alt="Proof Thumbnail" referrerPolicy="no-referrer" />
                              <div className="min-w-0 text-left">
                                <span className="text-[10px] font-mono text-slate-700 font-semibold block truncate">Render Proof Snapshot</span>
                                <span className="text-[8.5px] font-mono text-slate-400 block uppercase">image/png • loaded</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setProofImage("");
                              }}
                              className="text-red-650 hover:text-red-700 font-bold font-mono text-[9px] px-2.5 py-1.5 bg-red-50 hover:bg-red-100/80 rounded-lg transition-all duration-200 shrink-0 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Optional attached files list */}
                      <div className="space-y-2.5 pt-1">
                        <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                          Optional coordinate datasets
                        </label>
                        <div 
                          className="border border-dashed border-slate-200 hover:border-peach bg-white p-3 text-center cursor-pointer rounded-lg text-[10px] text-slate-400"
                          onClick={() => (coordFilesInputRef.current as any)?.click()}
                        >
                          <input 
                            type="file" 
                            ref={coordFilesInputRef}
                            className="hidden" 
                            onChange={(e) => handleManualFileChange(e, "coords")}
                          />
                          <span>Attach supporting matrixes configuration parameters</span>
                        </div>

                        {coordFiles.length > 0 && (
                          <div className="space-y-1 font-mono text-[9px]">
                            {coordFiles.map((file, i) => (
                              <div key={i} className="flex justify-between items-center p-2 bg-white rounded border border-slate-100">
                                <span>{file.name}</span>
                                <button type="button" onClick={() => setCoordFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-red-500 font-bold font-mono">Remove</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                    </>
                  )}

                  {/* Extension C: DETAILED PROJECT SPECIFICATIONS - Visual pass layout cleanup */}
                  {activeType === "project" && (
                    <div className="space-y-6">
                      
                      {/* SECTION 1: PROJECT CLASSIFICATION */}
                      <div className="p-5 bg-slate-50/50 border border-slate-200 rounded-xl space-y-4 text-left animate-fade-in">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-2">
                          <span className="w-5 h-5 rounded bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-[10px] font-mono">1</span>
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Project Classification</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* 1. Category Classification */}
                          <div className="space-y-1.5 text-left">
                            <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                              Category Classification <span className="text-red-500">*</span>
                            </label>
                            <select
                              value={projectCategory}
                              onChange={(e) => setProjectCategory((e.target as HTMLSelectElement).value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 font-medium text-slate-800 outline-none focus:border-indigo-500 transition text-xs"
                            >
                              {projectCategories.map((c) => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </div>

                          {/* 2. Difficulty Range */}
                          <div className="space-y-1.5 text-left">
                            <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                              Difficulty Range <span className="text-red-500">*</span>
                            </label>
                            <select
                              value={difficulty}
                              onChange={(e) => setDifficulty((e.target as HTMLSelectElement).value as DifficultyLevel)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 font-medium text-slate-800 outline-none focus:border-indigo-500 transition text-xs"
                            >
                              <option value="Beginner">Beginner Level</option>
                              <option value="Intermediate">Intermediate Level</option>
                              <option value="Advanced">Advanced Architecture</option>
                            </select>
                          </div>

                          {/* 3. Duration of project build */}
                          <div className="space-y-1.5 text-left">
                            <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                              Duration of project build <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="E.g. 1.5 Hours, 2.5 Hours, 1 Day"
                              value={projectDuration}
                              onChange={(e) => setProjectDuration((e.target as HTMLInputElement).value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 font-medium text-slate-800 outline-none focus:border-indigo-500 transition text-xs"
                            />
                          </div>
                        </div>

                        {/* 4. Project Title */}
                        <div className="space-y-1.5 text-left pt-1">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider flex justify-between font-mono">
                            <span>Project Title <span className="text-red-500">*</span></span>
                            <span className="text-slate-400 font-normal lowercase font-sans">Max 80 chars</span>
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            placeholder="E.g. CLI Adventure Dungeon RPG engine"
                            value={title}
                            onChange={(e) => setTitle((e.target as HTMLInputElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-indigo-550 transition text-xs"
                          />
                        </div>

                        {/* 5. Project Summary */}
                        <div className="space-y-1.5 text-left pt-1">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                            Project Summary <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            required
                            rows={3}
                            placeholder="Provide a concise introductory excerpt summarizing the project goals..."
                            value={description}
                            onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 outline-none focus:border-indigo-550 resize-none leading-relaxed transition font-light text-xs"
                          />
                        </div>

                        {/* 6. Keywords */}
                        <div className="space-y-1.5 text-left pt-1">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase tracking-wider block font-mono">
                            Ecosystem Keywords (Comma Separated)
                          </label>
                          <input
                            type="text"
                            placeholder="E.g. oop, classes, state preservation, gaming"
                            value={tagsRaw}
                            onChange={(e) => setTagsRaw((e.target as HTMLInputElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-indigo-550 transition text-xs"
                          />
                        </div>
                      </div>

                      {/* SECTION 2: PROJECT BLUEPRINT */}
                      <div className="p-5 bg-white border border-slate-200 rounded-xl space-y-6 text-left animate-fade-in">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                          <span className="w-5 h-5 rounded bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-[10px] font-mono">2</span>
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Project Blueprint</span>
                        </div>

                        {/* 1. Workbook Core Aim - Descriptive */}
                        <div className="space-y-2 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block font-mono">
                            Workbook Core Aim <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            required
                            rows={2}
                            placeholder="Outline architecture aims this coursework resolves..."
                            value={projectAim}
                            onChange={(e) => setProjectAim((e.target as HTMLTextAreaElement).value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-light text-slate-800 outline-none focus:border-indigo-550 resize-none leading-relaxed transition text-xs"
                          />

                          {/* 1.1 Expected Conceptual Takeaways - List under Aim with save block */}
                          <div className="mt-4 p-4 bg-slate-50/50 rounded-lg border border-slate-150 space-y-3">
                            <label className="font-semibold text-slate-600 text-[10px] uppercase block font-mono">
                              Expected Conceptual Takeaways
                            </label>
                            
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                placeholder="E.g. Class constructor states, dictionary indexing, exception catching etc."
                                value={featureInput}
                                onChange={(e) => setFeatureInput((e.target as HTMLInputElement).value)}
                                className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-805 outline-none focus:border-indigo-500 font-light"
                              />
                              <button 
                                type="button" 
                                onClick={addFeatureItem}
                                className="bg-[#5F8F97] hover:bg-[#4f7b82] hover:scale-[1.03] hover:shadow-md active:scale-[0.98] text-white font-medium px-4 rounded-lg transition-all duration-200 text-xs font-mono shrink-0 cursor-pointer"
                              >
                                Save Takeaway
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {projectFeaturesList.map((f, i) => (
                                <span key={i} className="bg-white border border-slate-150 text-slate-600 p-1.5 px-2.5 rounded-lg flex items-center gap-1.5 text-[10.5px] shadow-xs">
                                  <span className="truncate max-w-[200px] font-medium font-sans">{f}</span>
                                  <Trash2 
                                    className="w-3.5 h-3.5 text-slate-400 hover:text-red-500 cursor-pointer shrink-0" 
                                    onClick={() => removeFeatureItem(i)} 
                                  />
                                </span>
                              ))}
                              {projectFeaturesList.length === 0 && (
                                <span className="text-slate-400 text-[10px] italic">No takeaways added yet. Click save step to log expected checkpoints.</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* 2. Required Assets/Components - List of requirements, save block, no upload */}
                        <div className="space-y-2.5 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block font-mono">
                            Required Assets/Components
                          </label>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-light">Provide required hardware components, static dependencies or tech tools for this coursework folder configuration.</p>
                          
                          <div className="space-y-2 bg-slate-50 border border-slate-150 p-3 rounded-lg">
                            <input 
                              type="text" 
                              placeholder="Asset or Component Name (E.g. LED Screen, 10k Resistor, config.json, HeaderComponent)"
                              value={assetPathInput}
                              onChange={(e) => setAssetPathInput((e.target as HTMLInputElement).value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-indigo-500 font-light"
                            />
                            <button 
                              type="button" 
                              onClick={addRequiredAsset}
                              className="bg-[#5F8F97] text-white font-medium hover:bg-[#4f7b82] hover:scale-[1.02] hover:shadow-md active:scale-[0.98] py-1.5 px-3 rounded-md transition-all duration-200 w-full text-center tracking-tight text-[11px] font-mono cursor-pointer"
                            >
                              Save Component
                            </button>
                          </div>

                          <div className="space-y-1 max-h-28 overflow-y-auto pt-1">
                            {projectAssetsMock.map((a, i) => (
                              <div key={i} className="p-2 border border-slate-100 bg-white rounded-lg flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-slate-755 truncate max-w-[280px] font-mono">{a.path}</span>
                                <button type="button" onClick={() => removeRequiredAsset(i)} className="text-red-500 hover:text-red-750 font-bold shrink-0 font-mono text-[10px]">Remove</button>
                              </div>
                            ))}
                            {projectAssetsMock.length === 0 && (
                              <span className="text-slate-400 text-[10px] italic">No assets or components logged yet.</span>
                            )}
                          </div>
                        </div>

                        {/* 3. Project walkthrough steps */}
                        <div className="space-y-2.5 pt-1.5 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block font-mono">
                            Project Walkthrough Steps <span className="text-red-500">*</span>
                          </label>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-light">Break down sequentially logical steps and code explanation checkpoints for reference.</p>
                          
                          <div className="space-y-2 bg-slate-50 border border-slate-150 p-3 rounded-lg">
                            <input 
                              type="text" 
                              placeholder="Step Title (E.g. Phase 01: State Save Configuration)"
                              value={stepTitleInput}
                              onChange={(e) => setStepTitleInput((e.target as HTMLInputElement).value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-800 font-semibold"
                            />
                            <textarea 
                              rows={2}
                              placeholder="Provide deep architectural instructions for student reference..."
                              value={stepContentInput}
                              onChange={(e) => setStepContentInput((e.target as HTMLTextAreaElement).value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 resize-none leading-relaxed text-xs text-slate-500 font-light"
                            />
                            <button 
                              type="button" 
                              onClick={addWalkthroughStep}
                              className="bg-[#5F8F97] text-white font-medium hover:bg-[#4f7b82] hover:scale-[1.02] hover:shadow-md active:scale-[0.98] py-1.5 px-3 rounded-md transition-all duration-200 w-full text-center tracking-tight text-[11px] font-mono cursor-pointer"
                            >
                              Save Step
                            </button>
                          </div>

                          <div className="space-y-1.5 max-h-32 overflow-y-auto pt-1">
                            {projectWalkthroughList.map((step, i) => (
                              <div key={i} className="p-2 border border-slate-150 bg-white rounded-lg flex items-start justify-between gap-3 text-[11px]">
                                <div className="truncate text-left">
                                  <span className="font-bold text-indigo-650 block">Step 0{i+1}: {step.title}</span>
                                  <span className="text-slate-500 font-light text-[10px] truncate block mt-0.5">{step.content}</span>
                                </div>
                                <button type="button" onClick={() => removeWalkthroughStep(i)} className="text-red-500 hover:underline font-mono text-[9px] shrink-0 font-bold pt-0.5">Delete</button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 4. Downloadable Resource - multiple files upload, any format */}
                        <div ref={downloadableResourcesRef} className="space-y-2.5 pt-1.5 border-t border-slate-100 text-left scroll-mt-6">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase font-mono block">
                            Downloadable Resources (PDF, ZIP, Txt, Source Code Files, Docx, PDF, etc..)
                          </label>
                          
                          <div 
                            className="border border-dashed border-slate-205 hover:border-[#5B7085] p-4 text-center cursor-pointer rounded-lg bg-slate-50 hover:bg-white text-[10px] text-slate-400 transition"
                            onClick={() => (docFilesInputRef.current as any)?.click()}
                          >
                            <input 
                              type="file" 
                              ref={docFilesInputRef}
                              multiple
                              className="hidden" 
                              onChange={(e) => handleManualFileChange(e, "docs")}
                            />
                            <UploadCloud className="w-5.5 h-5.5 text-slate-400 mx-auto mb-1.5" />
                            <span className="block font-medium text-slate-700 text-center">Upload multiple files of any format</span>
                            <span className="block text-slate-400 text-[9px] font-light mt-0.5 text-center">Select manual files or drop documents</span>
                          </div>

                          {uploadError && (
                            <div className="p-3 bg-red-50/70 border border-red-150 text-red-700 rounded-xl text-[10px] font-mono leading-relaxed flex items-start gap-2 animate-fade-in my-2">
                              <span className="font-bold text-red-650 shrink-0">⚠️</span>
                              <div className="flex-1 text-left">
                                <span className="font-bold block text-red-855">Security Filter Warning</span>
                                <span>{uploadError}</span>
                              </div>
                              <button type="button" onClick={() => setUploadError(null)} className="text-red-500 hover:text-red-700 font-bold ml-1 text-xs px-1">✕</button>
                            </div>
                          )}

                          <div className="space-y-1 pt-1.5 max-h-32 overflow-y-auto">
                            {projectDocumentsMock.map((doc) => (
                              <div key={doc.id} className="p-2 border border-slate-100 bg-white rounded-lg flex items-center justify-between text-[11px]">
                                <div className="flex items-center gap-2">
                                  <span className="text-[9px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold">{doc.type}</span>
                                  <span className="font-semibold text-navy truncate max-w-[200px]">{doc.title}</span>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="text-slate-400 text-[9px] font-mono">{doc.size}</span>
                                  <button type="button" onClick={() => removeMockDocument(doc.id)} className="text-red-500 hover:text-red-700 font-semibold font-mono text-[10px]">Remove</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 5. Source Code - script editor with save button & suggestions */}
                        <div className="space-y-2.5 pt-1.5 border-t border-slate-100 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase font-mono block flex justify-between">
                            <span>Main Source Code (Execution Blueprint)</span>
                            <span className="text-[9.5px] text-[#FF8E53] lowercase font-normal bg-[#FF8E53]/5 px-2 py-0.5 rounded border border-[#FF8E53]/15 font-mono">main.py script</span>
                          </label>

                          <div className="rounded-xl overflow-hidden bg-slate-100 p-4 border border-slate-200 shadow-inner relative text-left">
                            <textarea
                              required
                              rows={8}
                              className="w-full bg-transparent border-0 outline-none text-slate-800 font-mono text-[11.5px] leading-relaxed font-normal"
                              spellCheck={false}
                              placeholder="class AssetLoader:\n    def __init__(self):\n        pass"
                              value={projectSourceCode}
                              onChange={(e) => setProjectSourceCode((e.target as HTMLTextAreaElement).value)}
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <button 
                              type="button"
                              onClick={() => {
                                setSaveFeedback(true);
                                setTimeout(() => setSaveFeedback(false), 2500);
                              }}
                              className="bg-[#5F8F97] text-white font-semibold hover:bg-[#4f7b82] hover:scale-[1.03] hover:shadow-md active:scale-[0.98] text-[10px] py-2 px-4 rounded-lg tracking-wide font-mono shadow-sm transition-all duration-200 shrink-0 cursor-pointer"
                            >
                              Save Source Code
                            </button>
                            {saveFeedback && (
                              <span className="text-emerald-500 font-bold animate-pulse text-[10px] font-mono">✓ Code draft session cached</span>
                            )}
                          </div>

                          <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-lg text-[10.5px] text-slate-600 font-light leading-relaxed">
                            💡 <span className="font-bold text-slate-705">Pro Tip:</span> For complex files system setups, multi-module solutions, or raw documentation scripts, we highly recommend deploying them as downloadable package modules (*.zip) directly inside the <span 
                              className="font-bold text-[#5F8F97] hover:text-[#4d757c] underline decoration-[#5F8F97]/30 hover:decoration-[#5F8F97] decoration-2 underline-offset-2 cursor-pointer transition-all duration-200"
                              onClick={() => {
                                downloadableResourcesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                              }}
                            >Downloadable Resources</span> section above.
                          </div>
                        </div>

                        {/* 6. Mock Output Screen Proof - Multi media uploads and sandbox toggle */}
                        <div className="space-y-3.5 pt-1.5 border-t border-slate-100 text-left">
                          <label className="font-semibold text-slate-700 text-[10px] uppercase block tracking-wider font-mono">
                            Mock Output Screen Proof <span className="text-red-500">*</span>
                          </label>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-light">Supply terminal screenshot captures or test run logs to serve as blueprint implementation proof for active sandbox workspaces.</p>
                          
                          <div 
                            className="border border-dashed border-slate-205 hover:border-indigo-400 rounded-lg p-5 bg-slate-50/40 hover:bg-white text-center cursor-pointer transition text-slate-400"
                            onClick={() => (imageInputRef.current as any)?.click()}
                          >
                            <input 
                              type="file" 
                              ref={imageInputRef} 
                              accept="image/*,video/*" 
                              multiple
                              className="hidden" 
                              onChange={(e) => handleManualFileChange(e, "proof")}
                            />
                            <UploadCloud className="w-5.5 h-5.5 text-slate-400 mx-auto mb-1.5" />
                            <span className="text-[11px] font-semibold text-slate-700 block text-center">Upload multiple videos or images</span>
                            <span className="text-[9.5px] text-slate-400 block font-light mt-0.5 text-center font-sans">Place images / video captures cleanly</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 max-h-32 overflow-y-auto">
                            {proofMediaList.map((m) => (
                              <div key={m.id} className="p-2 border border-slate-100 bg-slate-50/40 rounded-lg flex items-center justify-between text-[11px]">
                                <div className="flex items-center gap-2 truncate">
                                  <span className="font-bold text-[8px] bg-slate-200 text-slate-650 uppercase px-1 py-0.5 rounded shrink-0 font-mono">{m.type}</span>
                                  <span className="font-semibold text-slate-700 truncate max-w-[120px] font-mono">{m.name}</span>
                                </div>
                                <button 
                                  type="button" 
                                  onClick={() => setProofMediaList(p => p.filter(it => it.id !== m.id))} 
                                  className="text-red-500 hover:text-red-700 font-mono text-[10px]"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                            {proofMediaList.length === 0 && proofImage && (
                              <div className="p-2 border border-slate-100 bg-white rounded-lg flex items-center justify-between text-[11px] col-span-2">
                                <span className="font-semibold text-slate-700 truncate max-w-[200px] font-mono">✓ Base Execution Blueprint Snapshot</span>
                                <button type="button" onClick={() => setProofImage("")} className="text-red-505 font-bold shrink-0 font-mono text-[9px]">Remove</button>
                              </div>
                            )}
                          </div>

                          {/* Interactive Sandbox Toggle button */}
                          <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl flex items-center justify-between gap-4 mt-1">
                            <div className="text-left space-y-0.5 max-w-sm">
                              <span className="font-bold text-slate-800 text-[10.5px] block font-mono uppercase tracking-wide">Interactive Canvas Sandbox Console</span>
                              <span className="text-[9.5px] text-slate-500 leading-relaxed font-light block">Activate the sandbox compilation terminal checking triggers in direct student workspace viewport.</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSandboxEnabled(!sandboxEnabled)}
                              className={`relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                                sandboxEnabled ? "bg-indigo-600" : "bg-slate-300"
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                                  sandboxEnabled ? "translate-x-4.5" : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* SUBMISSION ACTION BUTTONS */}
                  <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-[10px] text-slate-400 max-w-sm block leading-relaxed font-light">
                      Submitting content registers it directly with community workspace catalogs. Confirm all fields before launching compilation checks.
                    </span>

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
                      {activeType === "python" && currentUser.isLoggedIn && (
                        <button
                          type="button"
                          disabled={isSubmitting || isSavingDraft}
                          onClick={handleSaveDraftDirectly}
                          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:scale-[1.03] hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold rounded-xl tracking-tight transition-all duration-200 shadow-sm w-full sm:w-auto text-center cursor-pointer select-none"
                        >
                          {isSavingDraft ? (
                            <Loader2 className="w-4 h-4 text-white animate-spin" />
                          ) : (
                            <Clock className="w-4 h-4 text-white" />
                          )}
                          <span>{isSavingDraft ? "Saving..." : (loadedDraftId ? "Update Draft" : "Save Draft")}</span>
                        </button>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting || isSavingDraft}
                        className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 hover:scale-[1.03] hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold rounded-xl tracking-tight transition-all duration-200 shadow-sm w-full sm:w-auto text-center cursor-pointer"
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 text-emerald-300 animate-spin" />
                        ) : (
                          <FileCode2 className="w-4 h-4 text-emerald-300" />
                        )}
                        <span>{isSubmitting ? "Compiling..." : uploadInfoMap[activeType].cta}</span>
                        {!isSubmitting && <ChevronRight className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                </form>
              </div>
            </div>
            </ErrorBoundary>

          </div>

        </div>
      )}

    </div>
  );
}
