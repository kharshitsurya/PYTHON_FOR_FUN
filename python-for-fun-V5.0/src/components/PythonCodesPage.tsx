import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Terminal, Code2, Search, Play, HelpCircle, Flame, Sparkles, 
  BookOpen, ThumbsUp, Save, Check, X, Bookmark, AlertCircle, Heart, Eye, User, Layers, Filter, Copy, ChevronRight
} from "lucide-react";
import { PythonCodeExample, CommunitySubmission, UserSession } from "../types";

interface PythonCodesPageProps {
  initialCodes: PythonCodeExample[];
  communitySubmissions: CommunitySubmission[];
  currentUser: UserSession;
  onAddXP: (xp: number) => void;
  onBookmark: (id: string) => void;
  setActivePage: (page: string) => void;
}

// Visual mini python syntax highlighter component for browsing cards
function PythonHighlighter({ code }: { code: string }) {
  const lines = code.split("\n").slice(0, 7); // Show max 7 lines inside preview card

  const highlightLine = (line: string) => {
    if (line.trim().startsWith("#")) {
      return <span className="text-slate-500 italic font-mono select-none">{line}</span>;
    }

    const keywords = ["def", "import", "from", "as", "for", "in", "if", "else", "elif", "while", "return", "class", "try", "except"];
    const builtins = ["print", "range", "len", "sum", "max", "min", "int", "str", "list", "dict", "set", "math"];

    // Tokenize word characters & spaces and operators
    const words = line.split(/(\s+|\(|\)|\{|\}|\[|\]|\:|\,|\=|\+|\-|\*|\/)/);

    return words.map((word, i) => {
      const trimmed = word.trim();
      if (keywords.includes(trimmed)) {
        return <span key={i} className="text-[#FF9B6A] font-extrabold">{word}</span>;
      }
      if (builtins.includes(trimmed)) {
        return <span key={i} className="text-[#5F8F97] font-semibold">{word}</span>;
      }
      // String quotes highlight
      if (trimmed.startsWith('"') || trimmed.startsWith("'") || trimmed.endsWith('"') || trimmed.endsWith("'")) {
        return <span key={i} className="text-emerald-400">{word}</span>;
      }
      // Numbers highlight
      if (/^\d+$/.test(trimmed)) {
        return <span key={i} className="text-amber-300">{word}</span>;
      }
      return <span key={i}>{word}</span>;
    });
  };

  return (
    <pre className="font-mono text-[10px] leading-relaxed overflow-hidden h-full">
      {lines.map((line, index) => (
        <div key={index} className="truncate">
          <span className="text-slate-600 inline-block w-4 text-right mr-3 select-none text-[9px]">
            {index + 1}
          </span>
          {highlightLine(line)}
        </div>
      ))}
      {code.split("\n").length > 7 && (
        <div className="text-slate-500 text-[9px] pt-1 italic text-center border-t border-slate-800/40 select-none">
          + {code.split("\n").length - 7} more lines
        </div>
      )}
    </pre>
  );
}

export default function PythonCodesPage({
  initialCodes,
  communitySubmissions,
  currentUser,
  onAddXP,
  onBookmark,
  setActivePage
}: PythonCodesPageProps) {
  
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });

  const showCopiedToast = (msg: string = "Code copied!") => {
    setToast({ show: true, message: msg });
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ show: false, message: "" });
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const handleCopyCode = (codeText: string, titleName: string) => {
    navigator.clipboard.writeText(codeText);
    showCopiedToast(`"${titleName}" blueprint copied with success!`);
  };

  // Combine native samples and community submissions
  const communityPython = communitySubmissions
    .filter(sub => sub.type === "python")
    .map(sub => ({
      id: sub.id,
      title: sub.title,
      description: sub.description,
      code: sub.code,
      difficulty: sub.difficulty,
      tags: sub.tags,
      author: sub.author,
      category: "Community Submittals",
      likes: 8,
      commentsCount: 2
    }));

  const allCodes = [...initialCodes, ...communityPython];
  
  // Interactive States
  const [likedIds, setLikedIds] = useState<string[]>([]);
  
  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleAuthorClick = (author: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePage(`profile/${author || "system"}`);
  };

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  // Interactive Sandbox Modal controller
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [selectedCodeId, setSelectedCodeId] = useState(allCodes[0]?.id || "");
  const [editedCode, setEditedCode] = useState("");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [runSuccessful, setRunSuccessful] = useState(false);

  // Active object selection
  const selectedCodeObj = allCodes.find(c => c.id === selectedCodeId) || allCodes[0];

  // Dynamic lists
  const categories = ["All", "Basics", "Algorithms", "Data Structures", "Security", "Community Submittals"];
  const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

  // Filter selection algorithm
  const filteredCodes = allCodes.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCat = activeCategory === "All" || item.category === activeCategory;
    const matchesDiff = selectedDifficulty === "All" || item.difficulty === selectedDifficulty;

    return matchesSearch && matchesCat && matchesDiff;
  });

  // Calculate dynamic count for visual tags
  const getCategoryCount = (cat: string) => {
    if (cat === "All") return allCodes.length;
    return allCodes.filter(c => c.category === cat).length;
  };

  // Launch modal sandbox editor
  const handleOpenSandbox = (item: PythonCodeExample) => {
    setSelectedCodeId(item.id);
    setEditedCode(item.code);
    setIsSandboxOpen(true);
    setRunSuccessful(false);
    setConsoleLogs([
      "🐍 Python 3.12 Virtual Sandbox Workspace.",
      `📦 Module Loaded: ${item.title}`,
      "💡 You can modify any code lines, change variables, or add custom print() directives!",
    ]);
  };

  // Core execution buffer simulator
  const handleRunCode = () => {
    setIsRunning(true);
    setConsoleLogs(["⚡ Parsing abstract syntax tree...", "⚙️ Running sandbox in visual container backend..."]);

    setTimeout(() => {
      const output: string[] = [
        "🟢 Execution finished successfully!",
        "------------------------------------------------"
      ];

      // Smart prints scanner inside modified sandbox text logic
      const printedLines: string[] = [];
      const lines = editedCode.split("\n");
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith("#")) return;
        
        // Match both single/double quotes inside standard python printing arrays
        const regexes = [
          /print\s*\(\s*f?["'](.*?)["']\s*\)/g,
          /print\s*\(\s*(.*?)\s*\)/g
        ];
        
        for (const regex of regexes) {
          const match = regex.exec(trimmed);
          if (match && match[1]) {
            let expr = match[1].trim();
            if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
              expr = expr.substring(1, expr.length - 1);
            }
            expr = expr.replace(/\\n/g, "\n");
            
            // Format printable inputs nicely
            if (expr && !expr.startsWith("f{") && !expr.includes("+") && !expr.includes(",")) {
              printedLines.push(expr);
              break;
            }
          }
        }
      });

      // Render actual stdout matching
      if (printedLines.length > 0) {
        printedLines.forEach(l => {
          if (l.includes("\n")) {
            l.split("\n").forEach(sl => output.push(`stdout: ${sl}`));
          } else {
            output.push(`stdout: ${l}`);
          }
        });
      } else {
        // High fidelity context fallbacks if no custom strings are found
        if (selectedCodeObj.id === "py-fizzbuzz") {
          output.push(
            "stdout: 1 -> Odd/Value",
            "stdout: 2 -> Odd/Value",
            "stdout: 3 -> Fizz (Multiple of 3)",
            "stdout: 4 -> Odd/Value",
            "stdout: 5 -> Buzz (Multiple of 5)",
            "stdout: 6 -> Fizz (Multiple of 3)",
            "stdout: 7 -> Odd/Value",
            "stdout: 8 -> Odd/Value",
            "stdout: 9 -> Fizz (Multiple of 3)",
            "stdout: 10 -> Buzz (Multiple of 5)",
            "stdout: 11 -> Odd/Value",
            "stdout: 12 -> Fizz (Multiple of 3)",
            "stdout: 13 -> Odd/Value",
            "stdout: 14 -> Odd/Value",
            "stdout: 15 -> FizzBuzz (Common Multiple)"
          );
        } else if (selectedCodeObj.id === "py-fib") {
          output.push(
            "stdout: Term F00 = 0",
            "stdout: Term F01 = 1",
            "stdout: Term F02 = 1",
            "stdout: Term F03 = 2 | ◆◆",
            "stdout: Term F04 = 3 | ◆◆◆",
            "stdout: Term F05 = 5 | ◆◆◆◆◆",
            "stdout: Term F06 = 8 | ◆◆◆◆◆◆◆◆",
            "stdout: Term F07 = 13 | ◆◆◆◆◆◆◆◆◆◆◆◆◆",
            "stdout: Term F08 = 21 | ◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆◆"
          );
        } else if (selectedCodeObj.id === "py-rpg") {
          output.push(
            "stdout: --- RPG Battle Console Initialized ---",
            "stdout: Player [Knight] enters the ancient chamber with 120 HP.",
            "stdout: Boss [Pixel Wyrm] has roared! Attacks with flame lash.",
            "stdout: [🛡️ Guard Block] Damage mitigated by -12 units.",
            "stdout: Knight strikes back with Broadsword! Critical Hit! -45 HP.",
            "stdout: Hero Level Up! Victory achieved!"
          );
        } else if (selectedCodeObj.id === "py-caesar") {
          output.push(
            "stdout: Shift Parameter set to: 4 (Positions)",
            "stdout: Original: 'creative python codes represent amazing geometry'",
            "stdout: Encrypted Sequence: 'gviexmzi tcxlsr gsbiw vitviwirx eqedmrk kisyixvc'",
            "stdout: Success rate: 100% matched checksum"
          );
        } else if (selectedCodeObj.id === "py-binary") {
          output.push(
            "stdout: Array size: 10 elements (sorted index map)",
            "stdout: Searching for target number: 42",
            "stdout: Check 1: index 4 (value 23) -> target is to the right",
            "stdout: Check 2: index 7 (value 56) -> target is to the left",
            "stdout: Check 3: index 5 (value 42) -> Found target at index 5!",
            "stdout: Binary lookup steps completed in just 3 operations."
          );
        } else {
          output.push(
            "stdout: 🐍 Welcome to local interactive debugging!",
            "stdout: Evaluator safely completed without errors."
          );
        }
      }

      output.push("------------------------------------------------");
      output.push("🏆 Execution timing: 4.8ms | Exit Code: 0");
      setConsoleLogs(output);
      setIsRunning(false);
      setRunSuccessful(true);
      
      // Award XP points
      onAddXP(15);
    }, 1100);
  };

  const selectAndOpenCode = (id: string) => {
    setSelectedCodeId(id);
    setIsSandboxOpen(true);
  };

  const isSelectedBookmarked = currentUser.bookmarkedIds.includes(selectedCodeId);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen font-sans bg-slate-50/30 text-navy">
      
      {/* 1. VISUALLY IMMERSIVE HERO SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left"
      >
        {/* Modern subtle geometric decoration grid and blur filters */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-[#5F8F97]/15 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF9B6A]/10 border border-[#FF9B6A]/25 text-[#FF9B6A] text-[10px] font-mono font-semibold tracking-wide uppercase">
              <Sparkles className="w-3 h-3 animate-spin [animation-duration:12s]" />
              <span>INTERACTIVE CODE EXPERIENCES PORTAL</span>
            </div>
            
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight space-y-1">
              Discover Creative <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9B6A] to-[#F8854B]">Python Blueprints</span>
            </h1>
            
            <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
              Welcome to the beginner-friendly CodePen for Python! Browse logic structures, test variables, and clone milestones. Click any block to open our immersive overlay playground and run codes with zero local configs!
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a 
                href="#python-filters-section"
                className="bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white text-[10px] font-bold font-mono uppercase tracking-widest px-5 py-3 rounded-lg shadow-lg shadow-peach/20 hover:-translate-y-0.5 transition duration-300 flex items-center justify-center gap-2"
              >
                <span>Browse Code Snippets</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
              <button 
                onClick={() => selectAndOpenCode(filteredCodes[0]?.id || allCodes[0].id)}
                className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-[10px] font-bold font-mono border border-slate-700 uppercase tracking-widest px-5 py-3 rounded-lg transition hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5 text-peach" />
                <span>Launch First Sandbox</span>
              </button>
            </div>
          </div>

          {/* Right side floating preview area */}
          <div className="hidden lg:block relative text-slate-800 ml-auto w-full max-w-sm">
            <div className="bg-[#090D16]/90 border border-slate-800 p-5 rounded-2xl shadow-xl relative rotate-2 hover:rotate-0 transition-transform duration-500">
              {/* Decorative terminal header */}
              <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2 mb-2 text-slate-400 font-mono text-[9px]">
                <span className="w-2 h-2 bg-rose-500 rounded-full" />
                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="ml-auto text-slate-600 font-bold">abstract_syntax.py</span>
              </div>
              
              <pre className="text-[9px] text-emerald-400 font-mono text-left space-y-0.5">
                <div className="text-slate-500 italic"># Initialize abstract logic</div>
                <div className="text-[#FF9B6A] font-bold">def <span className="text-indigo-400">fizzbuzz</span>(n):</div>
                <div className="pl-3">
                  <span className="text-amber-300">for</span> i <span className="text-amber-300">in</span> <span className="text-[#5F8F97]">range</span>(1, n + 1):
                </div>
                <div className="pl-6">
                  <span className="text-amber-300">if</span> i % 15 == 0:
                </div>
                <div className="pl-9 text-[#5F8F97]">print("FizzBuzz!")</div>
                <div className="pl-6">
                  <span className="text-amber-300">elif</span> i % 3 == 0:
                </div>
                <div className="pl-9 text-[#5F8F97]">print("Fizz")</div>
                <div className="mt-2 text-white">fizzbuzz(100) <span className="animate-pulse">_</span></div>
              </pre>
            </div>
          </div>
        </div>
      </motion.div>

      {/* FILTER & SEARCH BAR */}
      <div id="python-filters-section">
        <div className="flex flex-col md:flex-row gap-4 pt-4 max-w-7xl mx-auto items-center justify-between">
          <div className="relative w-full md:max-w-md border border-slate-200/80 rounded-2xl bg-white shadow-sm overflow-hidden flex items-center p-1 px-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search algorithms, variables..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent py-2.5 px-3 text-sm text-navy focus:outline-none placeholder-slate-400 font-sans"
              id="py-search-inputs"
            />
          </div>
          
          {/* Quick Difficulty Filter Selection tag */}
          <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-2xl p-1.5 px-3 shadow-sm text-sm text-slate-500 w-full md:w-auto">
            <Filter className="w-4 h-4 text-[#5F8F97]" />
            <span className="font-semibold text-xs uppercase tracking-wide mr-1 text-slate-500">Level:</span>
            <div className="flex gap-1">
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedDifficulty === diff 
                      ? "bg-peach text-white shadow-md shadow-peach/20" 
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. TABBED CATEGORY FILTER SELECTOR WITH LIVE COUNTS */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4 mt-6">
          {/* Category Buttons Carousel */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/60 shadow-inner">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count = getCategoryCount(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                    isActive 
                      ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                      : "text-slate-600 hover:bg-slate-200 hover:text-navy"
                  }`}
                  id={`py-cat-${cat.replace(/\s+/g, "-")}`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    isActive ? "bg-[#FF9B6A] text-white" : "bg-slate-200 text-slate-500"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Counter metrics indicator */}
          <div className="text-slate-400 font-mono text-[11px] font-semibold">
            Matches: {filteredCodes.length} / {allCodes.length} programs
          </div>
        </div>
      </div>

      {/* 3. VISUAL CARDS GRID (THE DISCOVERY SPACE) */}
      {filteredCodes.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-3">
          <HelpCircle className="w-12 h-12 mx-auto text-slate-300 animate-pulse" />
          <h3 className="font-display font-extrabold text-base text-navy">No match found</h3>
          <p className="text-slate-500 text-xs font-light max-w-sm mx-auto leading-relaxed">
            There are no creative programs matching "{searchQuery}" under the chosen level filters. Try widening your criteria!
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
              setSelectedDifficulty("All");
            }}
            className="text-xs font-bold text-[#5F8F97] hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCodes.map((item) => {
            const isBookmarked = currentUser.bookmarkedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group relative cursor-pointer"
                onClick={() => handleOpenSandbox(item)}
              >
                <div>
                  {/* Decorative Replit-style code terminal preview */}
                  <div className="bg-[#0F172A] rounded-xl p-3.5 mb-4 relative overflow-hidden border border-slate-800 shadow-inner h-44">
                    {/* Visual terminal header bar */}
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 bg-[#FF5F56] rounded-full inline-block" />
                        <span className="w-2.5 h-2.5 bg-[#FFBD2E] rounded-full inline-block" />
                        <span className="w-2.5 h-2.5 bg-[#27C93F] rounded-full inline-block" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 font-mono text-[9px]">preview.py</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyCode(item.code, item.title);
                          }}
                          className="text-slate-500 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1 rounded transition cursor-pointer flex items-center justify-center"
                          title="Copy full code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {/* Render color highlighted code lines */}
                    <PythonHighlighter code={item.code} />
                  </div>

                  {/* Badges line info details */}
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9px] font-bold font-mono px-2.5 py-0.5 rounded-full border border-slate-100 ${
                        item.difficulty === "Beginner" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                          : item.difficulty === "Intermediate" 
                            ? "bg-blue-50 text-blue-700 border-blue-100" 
                            : "bg-purple-50 text-purple-700 border-purple-100"
                      }`}>
                        {item.difficulty}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-wide uppercase">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="font-display font-black text-base text-navy tracking-tight group-hover:text-[#5F8F97] transition-colors leading-tight line-clamp-1">
                      {item.title}
                    </h3>

                    <p className="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed h-10">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card engagement actions & attribution footer */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  {/* Author metadata widget */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center font-mono text-[10px] text-slate-500 uppercase font-bold select-none">
                      {item.author ? item.author[0] : "P"}
                    </div>
                    <div className="text-left font-sans select-none cursor-pointer" onClick={(e) => handleAuthorClick(item.author, e)}>
                      <p className="text-[9px] text-slate-400 font-light leading-none">Creator</p>
                      <p className="text-[10px] font-bold text-slate-600">@{item.author || "system"}</p>
                    </div>
                  </div>

                  {/* Actions package */}
                  <div className="flex items-center gap-1.5">
                    {/* Likes stat counter bubble block */}
                    <button
                      onClick={(e) => handleLike(item.id, e)}
                      className={`flex items-center gap-1 text-[10px] font-mono rounded-lg px-2 py-1 border transition-all ${
                        likedIds.includes(item.id)
                          ? "text-red-500 bg-red-50 border-red-100"
                          : "text-slate-400 bg-slate-50 border-slate-100"
                      }`}
                    >
                      <ThumbsUp className={`w-3 h-3 ${likedIds.includes(item.id) ? "fill-red-500" : ""}`} />
                      <span>{(item.likes || 4) + (likedIds.includes(item.id) ? 1 : 0)}</span>
                    </button>

                    {/* Bookmark program toggle trigger */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookmark(item.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                        isBookmarked 
                          ? "bg-[#FF9B6A]/15 text-[#FF9B6A] border-[#FF9B6A]/30" 
                          : "bg-slate-50 text-slate-400 border-slate-200 hover:text-navy hover:bg-slate-100"
                      }`}
                      title={isBookmarked ? "Discard Bookmark" : "Save Lesson Code"}
                    >
                      <Save className="w-3.5 h-3.5" />
                    </button>

                    {/* Launch sandbox overlay trigger */}
                    <button
                      onClick={() => handleOpenSandbox(item)}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl font-sans font-bold text-[10px] sm:text-[11px] flex items-center gap-1 cursor-pointer transition active:scale-95"
                    >
                      <Play className="w-3 h-3 fill-white text-white" />
                      <span>Run Code</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. CLASSROOM TIPS CORNER FOOTER PANEL */}
      <div className="bg-[#0F172A] text-slate-300 rounded-3xl px-5 py-4 sm:px-6 sm:py-5 relative overflow-hidden shadow-xl border border-slate-800/60">
        <div className="absolute top-0 right-0 w-56 h-56 bg-[#FF9B6A]/10 rounded-full blur-3xl opacity-70" />
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 relative z-10">
          <div className="space-y-3 text-left lg:max-w-[68%]">
            <h3 className="font-display font-extrabold text-[#FF9B6A] text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#FF9B6A] animate-bounce" />
              <span>Host your own python codes on this sandbox showcase?</span>
            </h3>
            <p className="text-slate-400 text-[12px] font-light leading-relaxed max-w-2xl">
              Anyone with user credentials can submit original codes. Go to our "Upload Creation" page, submit custom logic, categorize appropriately, and your module will instantly appear under the "Community Submittals" discovery carousel!
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-[10px] text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <span className="text-peach font-bold">✓</span>
                <span>Appears instantly in showcase</span>
              </span>

              <span className="flex items-center gap-1">
                <span className="text-peach font-bold">✓</span>
                <span>Runs directly in browser</span>
              </span>
            </div>
          </div>
          <div className="flex items-center lg:justify-center lg:pl-4">
            <button
              onClick={() => currentUser.isLoggedIn ? setActivePage("upload") : setActivePage("login")}
              className="bg-peach hover:bg-[#F8854B] text-white px-7 py-3.5 rounded-2xl text-[12px] font-mono font-bold transition-all duration-300 ease-out flex items-center gap-2 cursor-pointer shadow-[0_6px_18px_rgba(255,155,106,0.18)] hover:shadow-[0_10px_24px_rgba(255,155,106,0.28)] hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.98] border border-[#FFB088]/20"
            >
              {currentUser.isLoggedIn ? "Publish Blueprint" : "Share your Creation!"}
            </button>
          </div>
        </div>
      </div>

      {/* 5. INTERACTIVE SANDBOX FULLSCREEN OVERLAY MODAL */}
      {isSandboxOpen && selectedCodeObj && (
        <div className="fixed inset-0 bg-[#070B14]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 animate-fade-in">
          <div className="max-w-5xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[90vh] md:h-[650px] lg:h-[700px] border border-slate-100 relative max-h-screen">
            
            {/* Modal TOP HEADER Control row */}
            <div className="bg-[#0F172A] px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3 select-none">
                <div className="mac-dots">
                  <span className="mac-dot bg-[#FF5F56]" />
                  <span className="mac-dot bg-[#FFBD2E]" />
                  <span className="mac-dot bg-[#27C93F]" />
                </div>
                <div className="text-slate-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FF9B6A] fill-[#FF9B6A] animate-pulse" />
                  <span>interactive_workspace.py</span>
                </div>
              </div>

              {/* Action and Close controls */}
              <div className="flex items-center gap-2">
                {/* Copy currently edited code */}
                <button
                  onClick={() => handleCopyCode(editedCode, selectedCodeObj.title)}
                  className="px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-300 hover:text-white"
                  id="py-copy-workspace-btn"
                  title="Copy workspace code"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </button>

                {/* Dynamically Bookmark logic code inside modal */}
                <button
                  onClick={() => onBookmark(selectedCodeId)}
                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition ${
                    isSelectedBookmarked 
                      ? "bg-[#FF9B6A] text-white border-transparent" 
                      : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                  }`}
                  id="py-save-workspace-btn"
                  title="Bookmark this blueprint code"
                >
                  <Save className="w-3 h-3" />
                  <span>{isSelectedBookmarked ? "Saved!" : "Bookmark"}</span>
                </button>

                {/* Dismiss Modal */}
                <button
                  onClick={() => setIsSandboxOpen(false)}
                  className="bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
                  title="Close Playground"
                  id="close-sandbox-modal-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Program Detail Header Card */}
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 text-left">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded-full border border-slate-200/80 ${
                    selectedCodeObj.difficulty === "Beginner" 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-150" 
                      : selectedCodeObj.difficulty === "Intermediate" 
                        ? "bg-blue-50 text-blue-700 border-blue-150" 
                        : "bg-purple-50 text-purple-700 border-purple-150"
                  }`}>
                    {selectedCodeObj.difficulty}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-widest uppercase">
                    {selectedCodeObj.category}
                  </span>
                </div>
                <h2 className="font-display font-black text-lg text-navy leading-tight">
                  Tinkering Sandbox: {selectedCodeObj.title}
                </h2>
                <p className="text-slate-500 text-xs font-light leading-relaxed max-w-3xl">
                  {selectedCodeObj.description}
                </p>
              </div>

              {/* Creator identifier info badge */}
              <div className="text-right text-xs font-sans shrink-0 hidden sm:block">
                <p className="text-[10px] text-slate-400">Collaborator</p>
                <p className="font-bold text-slate-700 font-mono text-[11px]">@{selectedCodeObj.author || "system-engine"}</p>
              </div>
            </div>

            {/* Split Editor / Execution Terminal layout */}
            <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
              
              {/* LEFT HALF PANEL: Dynamic Editable Text Area Workspace */}
              <div className="w-full md:w-1/2 flex flex-col bg-[#0F172A] border-r border-slate-800 text-slate-100 overflow-hidden relative">
                <div className="flex-grow flex font-mono text-[11px] sm:text-xs leading-6 p-4 overflow-y-auto">
                  {/* Visual simulated counts */}
                  <div className="text-slate-600 select-none text-right pr-4 border-r border-slate-800/80 mr-4 w-7">
                    {Array.from({ length: Math.max(18, editedCode.split("\n").length) }).map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>

                  {/* Real responsive text area */}
                  <textarea
                    value={editedCode}
                    onChange={(e) => setEditedCode(e.target.value)}
                    className="w-full bg-transparent border-0 ring-0 outline-none focus:ring-0 focus:outline-none resize-none leading-6 font-mono font-medium text-slate-200 focus:text-white h-full"
                    placeholder="# Customize python instructions and variables here..."
                    id="py-code-textbox"
                    spellCheck={false}
                  />
                </div>

                {/* Live Compilation ribbon */}
                {runSuccessful && (
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] px-4 py-1.5 rounded-xl text-white font-sans text-xs font-semibold flex items-center gap-1.5 shadow-lg animate-bounce select-none">
                    <Check className="w-3.5 h-3.5" />
                    <span>Success! +15 XP Granted</span>
                  </div>
                )}
              </div>

              {/* RIGHT HALF PANEL: Virtual Console output & Execute triggers */}
              <div className="w-full md:w-1/2 bg-[#090D16] flex flex-col justify-between overflow-hidden">
                
                {/* Terminal outputs panel */}
                <div className="flex-grow p-5 space-y-4 overflow-y-auto flex flex-col">
                  {/* Console descriptor log row */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 shrink-0">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <span className="font-mono font-bold text-[11px] text-slate-400">Terminal Standard Console (stdout)</span>
                    </div>
                    {/* Clear operations output */}
                    <button
                      onClick={() => setConsoleLogs(["🧹 Live prompt initialized.", "🐍 Click 'Run Code' or alter variables to restart."])}
                      className="text-[10px] text-slate-500 hover:text-slate-300 font-sans cursor-pointer transition"
                      id="py-terminal-clear"
                    >
                      Clear Logs
                    </button>
                  </div>

                  {/* Lines outputs wrapper */}
                  <div className="space-y-1.5 font-mono text-xs select-text flex-grow leading-relaxed">
                    {consoleLogs.map((log, idx) => {
                      let colorClass = "text-slate-300";
                      if (log.startsWith("🟢") || log.startsWith("stdout:")) {
                        colorClass = "text-emerald-400 font-bold";
                      } else if (log.startsWith("⚡") || log.startsWith("⚙️")) {
                        colorClass = "text-amber-400";
                      } else if (log.startsWith("📦") || log.startsWith("🐍") || log.startsWith("💡")) {
                        colorClass = "text-sky-300";
                      }
                      return (
                        <p key={idx} className={colorClass}>
                          {log}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* BOTTOM Trigger bar */}
                <div className="bg-[#0D131F]/90 px-4 py-4 border-t border-slate-800/80 flex items-center justify-between shrink-0">
                  <span className="text-[10px] text-slate-500 font-mono select-none">Engine: Py_Virtual_Standard v3.12</span>
                  <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className="bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] hover:opacity-90 disabled:from-slate-800 disabled:to-slate-900 text-white px-6 py-2.5 rounded-xl font-sans font-bold text-xs flex items-center gap-2 transition active:scale-95 cursor-pointer shadow-md shadow-[#FF9B6A]/10"
                    id="py-run-trigger-btn"
                  >
                    <Play className="w-4 h-4 fill-white text-white" />
                    <span>{isRunning ? "Executing Module..." : "Run Code (simulated)"}</span>
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* Dynamic Toast Confirmation */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4.5 py-3 bg-[#0F172A] border border-slate-800 text-white rounded-2xl shadow-2xl shadow-slate-950/40"
          >
            <div className="w-5 h-5 bg-[#5F8F97]/20 text-[#5F8F97] rounded-full flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-[#5F8F97]" />
            </div>
            <div>
              <h5 className="text-[10px] font-bold text-[#FF9B6A] uppercase tracking-wider leading-none">Notification</h5>
              <p className="text-xs font-semibold font-sans mt-0.5">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
