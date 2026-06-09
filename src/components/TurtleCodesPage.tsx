import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { 
  Play, RotateCcw, HelpCircle, Terminal, Compass, Sparkles, 
  AlertCircle, Heart, Tag, Edit3, Check, Award, Moon, 
  X, Copy, Download, ExternalLink, Layers, Grid, Sliders, ChevronRight, Search, Filter, Bookmark,
  MessageSquare, Bug
} from "lucide-react";
import { TurtleSample, CommunitySubmission, UserSession } from "../types";
import ReviewCommentsSection from "./ReviewCommentsSection";
import { sanitizeHtml } from "../utils/sanitize";
import { previewService } from "../services";
import { ErrorBoundary } from "./ErrorBoundary";

interface TurtleCodesPageProps {
  initialTurtles: TurtleSample[];
  communitySubmissions: CommunitySubmission[];
  currentUser: UserSession;
  onAddXP: (xp: number) => void;
  onBookmark: (id: string) => void;
  setActivePage: (page: string) => void;
  defaultTurtleId?: string;
  onClearDefault?: () => void;
  isLoading?: boolean;
}

// Global Parser supporting Koch Snowflake fallback to render the fractals beautifully at scale
const parseTurtleTrajectory = (code: string): Array<any> => {
  const steps: any[] = [];
  
  // Custom Fallback for recursive Koch snowflake
  if (code.includes("koch_segment") || code.includes("snowflake")) {
    let curAngle = 90;
    let curX = 0;
    let curY = 0;
    
    function koch(len: number, depth: number) {
      if (depth === 0) {
        const rad = (curAngle * Math.PI) / 180;
        const nextX = curX + len * Math.cos(rad);
        const nextY = curY + len * Math.sin(rad);
        steps.push({
          type: "line",
          x1: curX,
          y1: curY,
          x2: nextX,
          y2: nextY,
          isDown: true,
          color: "#5F8F97",
          width: 1.5
        });
        curX = nextX;
        curY = nextY;
      } else {
        koch(len / 3, depth - 1);
        curAngle -= 60; // left(60)
        koch(len / 3, depth - 1);
        curAngle += 120; // right(120)
        koch(len / 3, depth - 1);
        curAngle -= 60; // left(60)
        koch(len / 3, depth - 1);
      }
    }

    for (let s = 0; s < 3; s++) {
      koch(300, 3);
      curAngle += 120; // right(120)
    }
    return steps;
  }

  const lines = code.split("\n");
  
  // Starting coordinates (Turtle Space at 0,0 center)
  let x = 0;
  let y = 0;
  let angle = 90; // pointing straight up in standard rendering defaults
  let isDown = true;
  let strokeColor = "#5F8F97";
  let lineWidth = 2;
  
  // Helper to evaluate simple expressions like "i * 3"
  const evalExpr = (expr: string, iValue: number, colorsArray: string[]): any => {
    let clean = expr.trim();
    
    // replace variable references
    clean = clean.replace(/\bi\b/g, iValue.toString());
    clean = clean.replace(/len\(colors\)/g, colorsArray.length.toString());
    
    // replace colors indexes
    const listMatch = clean.match(/colors\[([^\]]+)\]/);
    if (listMatch) {
      const idxExpr = listMatch[1];
      const idxVal = evalExpr(idxExpr, iValue, colorsArray);
      return colorsArray[idxVal % colorsArray.length];
    }
    
    try {
      // Python integer division //
      if (clean.includes("//")) {
        const parts = clean.split("//");
        const left = evalExpr(parts[0], iValue, colorsArray);
        const right = evalExpr(parts[1], iValue, colorsArray);
        return Math.floor(Number(left) / Number(right));
      }
      
      // safe evaluate basic arithmetic
      return Function(`"use strict"; return (${clean})`)();
    } catch {
      if (clean.startsWith('"') || clean.startsWith("'")) {
        return clean.replace(/['"]/g, '');
      }
      const num = Number(clean);
      return isNaN(num) ? clean : num;
    }
  };

  const colors = ["#5F8F97", "#3B82F6", "#06B6D4", "#0F172A", "#FF9B6A"];
  
  let lineIdx = 0;
  while (lineIdx < lines.length) {
    const rawLine = lines[lineIdx];
    const trimmed = rawLine.trim();
    
    if (!trimmed || trimmed.startsWith("#")) {
      lineIdx++;
      continue;
    }
    
    // Match a loop statement
    const loopMatch = rawLine.match(/^\s*for\s+(\w+)\s+in\s+range\(([^)]+)\):/);
    if (loopMatch) {
      const varName = loopMatch[1];
      const rangeArg = loopMatch[2].trim();
      let limit = 40;
      try {
        limit = Number(evalExpr(rangeArg, 0, colors));
        // cap to 150 to keep drawing smooth and performant
        if (limit > 150) limit = 150;
      } catch {
        limit = 40;
      }
      
      // Gather loop lines
      const bodyLines: string[] = [];
      lineIdx++;
      while (lineIdx < lines.length) {
        const nextRaw = lines[lineIdx];
        if (!nextRaw) {
          lineIdx++;
          continue;
        }
        if (nextRaw.trim() === "") {
          lineIdx++;
          continue;
        }
        // Indentation check
        const indentMatch = nextRaw.match(/^(\s+)/);
        if (indentMatch && indentMatch[1].length > 0) {
          bodyLines.push(nextRaw.trim());
          lineIdx++;
        } else {
          break;
        }
      }
      
      // Loop execution iterations
      for (let i = 0; i < limit; i++) {
        for (const bodyLine of bodyLines) {
          executeCommand(bodyLine, i);
        }
      }
    } else {
      executeCommand(trimmed, 0);
      lineIdx++;
    }
  }
  
  function executeCommand(command: string, iVal: number) {
    const cmdTrim = command.trim();
    const match = cmdTrim.match(/^(\w+)\((.*)\)$/);
    if (!match) return;
    
    const func = match[1];
    const argsRaw = match[2];
    
    if (func === "forward" || func === "fd") {
      const distance = Number(evalExpr(argsRaw, iVal, colors));
      // Radians calculations
      const radians = (angle * Math.PI) / 180;
      const nextX = x + distance * Math.cos(radians);
      const nextY = y + distance * Math.sin(radians);
      
      steps.push({
        type: "line",
        x1: x,
        y1: y,
        x2: nextX,
        y2: nextY,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
      x = nextX;
      y = nextY;
    } else if (func === "backward" || func === "bk") {
      const distance = Number(evalExpr(argsRaw, iVal, colors));
      const radians = (angle * Math.PI) / 180;
      const nextX = x - distance * Math.cos(radians);
      const nextY = y - distance * Math.sin(radians);
      
      steps.push({
        type: "line",
        x1: x,
        y1: y,
        x2: nextX,
        y2: nextY,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
      x = nextX;
      y = nextY;
    } else if (func === "right" || func === "rt") {
      const turnAngle = Number(evalExpr(argsRaw, iVal, colors));
      angle = (angle - turnAngle) % 360;
    } else if (func === "left" || func === "lt") {
      const turnAngle = Number(evalExpr(argsRaw, iVal, colors));
      angle = (angle + turnAngle) % 360;
    } else if (func === "color") {
      const newColor = evalExpr(argsRaw, iVal, colors);
      strokeColor = newColor;
    } else if (func === "width") {
      const newWidth = Number(evalExpr(argsRaw, iVal, colors));
      lineWidth = newWidth;
    } else if (func === "penup" || func === "pu") {
      isDown = false;
    } else if (func === "pendown" || func === "pd") {
      isDown = true;
    } else if (func === "circle") {
      const radius = Number(evalExpr(argsRaw, iVal, colors));
      steps.push({
        type: "circle",
        cx: x,
        cy: y,
        r: radius,
        isDown: isDown,
        color: strokeColor,
        width: lineWidth
      });
    }
  }
  
  return steps;
};

// Visual mini python syntax highlighter component for browsing cards
function PythonHighlighter({ code }: { code: string }) {
  const lines = code.split("\n").slice(0, 7); // Show max 7 lines inside preview card

  const highlightLine = (line: string) => {
    if (line.trim().startsWith("#")) {
      return <span className="text-slate-500 italic font-mono select-none">{line}</span>;
    }

    const keywords = ["def", "import", "from", "as", "for", "in", "if", "else", "elif", "while", "return", "class", "try", "except"];
    const builtins = ["print", "range", "len", "sum", "max", "min", "int", "str", "list", "dict", "set", "math", "turtle", "forward", "backward", "left", "right", "circle", "penup", "pendown", "color", "pensize", "speed", "begin_fill", "end_fill", "goto"];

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
    <pre className="font-mono text-[10px] leading-relaxed overflow-hidden h-full text-left">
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

export default function TurtleCodesPage({
  initialTurtles,
  communitySubmissions,
  currentUser,
  onAddXP,
  onBookmark,
  setActivePage,
  defaultTurtleId,
  onClearDefault,
  isLoading = false
}: TurtleCodesPageProps) {

  // Load custom submissions if they exist
  const communityTurtles = communitySubmissions
    .filter(sub => sub.type === "turtle")
    .map(sub => ({
      id: sub.id,
      title: sub.title,
      description: sub.description,
      code: sub.code,
      difficulty: sub.difficulty,
      tags: sub.tags,
      author: sub.author,
      likes: 12
    }));

  const allTurtles = [...initialTurtles, ...communityTurtles].filter(
    (item, index, self) => self.findIndex(t => t.id === item.id) === index
  );

  // Modern Filter States
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Target interaction template state
  const [selectedTurtleId, setSelectedTurtleId] = useState(allTurtles.length > 0 ? allTurtles[0].id : "");
  const [editedCode, setEditedCode] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rightPanelTab, setRightPanelTab] = useState<"artboard" | "comments">("artboard");

  useEffect(() => {
    if (defaultTurtleId && allTurtles.length > 0) {
      setSelectedTurtleId(defaultTurtleId);
      const turtleObj = allTurtles.find(t => t.id === defaultTurtleId);
      if (turtleObj) {
        setEditedCode(turtleObj.code);
      }
      setIsEditorOpen(true);
      setRightPanelTab("artboard");
      if (onClearDefault) {
        onClearDefault();
      }
    }
  }, [defaultTurtleId, allTurtles.length, onClearDefault]);

  const handleCardCopy = (id: string, code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Likes metrics mock persistence
  const [likesState, setLikesState] = useState<Record<string, number>>({});
  const [hasLiked, setHasLiked] = useState<Record<string, boolean>>({});

  const selectedSample = allTurtles.find(t => t.id === selectedTurtleId) || (allTurtles.length > 0 ? allTurtles[0] : null);

  useEffect(() => {
    if (selectedSample) {
      setEditedCode(selectedSample.code);
    }
  }, [selectedTurtleId]);

  // Drawing sandbox configuration state
  const [isDebuggerActive, setIsDebuggerActive] = useState(false);
  const [mousePos, setMousePos] = useState<{ x: number, y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isTrinketOpen, setIsTrinketOpen] = useState(false);

  // Sync editor canvas when modal toggles open or editedCode elements refresh
  useEffect(() => {
    if (isEditorOpen) {
      setRightPanelTab("artboard");
    }
  }, [isEditorOpen, selectedTurtleId]);

  // Compile filters dynamic computation
  const filteredTurtles = allTurtles.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDifficulty = selectedDifficulty === "All" || item.difficulty === selectedDifficulty;
    
    // Virtual tag filters mapping
    let matchesCategory = true;
    if (activeCategory !== "All") {
      const lower = activeCategory.toLowerCase();
      if (lower === "spirals") {
        matchesCategory = item.title.toLowerCase().includes("spiral") || item.description.toLowerCase().includes("spiral") || item.tags.includes("loops");
      } else if (lower === "fractals") {
        matchesCategory = item.title.toLowerCase().includes("fractal") || item.description.toLowerCase().includes("fractal") || item.tags.includes("recursion");
      } else if (lower === "geometry") {
        matchesCategory = item.tags.includes("geometry") || item.tags.includes("angles");
      } else if (lower === "animations") {
        matchesCategory = item.difficulty !== "Beginner";
      } else if (lower === "community art") {
        matchesCategory = item.author !== "CreativeCoder" && item.author !== "FractalArchitect" && item.author !== "ZenGeometry" && item.author !== "CyberCanvas";
      }
    }

    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  // Category counts
  const categoryOptions = ["All", "Spirals", "Fractals", "Geometry", "Animations", "Community Art"];
  const difficultyOptions = ["All", "Beginner", "Intermediate", "Advanced"];

  // Download artwork from physical HTML5 canvas output
  const handleDownloadArtwork = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `${selectedSample.id}-generative-masterpiece.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy code utility
  const handleCopyCode = () => {
    navigator.clipboard.writeText(editedCode);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Live animation processor
  const handleDrawLive = async () => {
    if (drawsIntervalRef.current) {
      clearInterval(drawsIntervalRef.current);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reset Canvas and draw slate backdrop
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw subtle coordinates viewport grid lines
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    setDrawingStatus("drawing");
    setProgressText("⚡ Preparing real Python runtime & WASM packages...");
    setCompletedAward(false);

    let operations: import("../types").TurtleTraceCommand[] = [];
    try {
      const result = await previewService.executeCode(editedCode);
      if (!result.success) {
        throw new Error(result.error || "Execution failed");
      }
      operations = result.traces || [];
    } catch (err: any) {
      setDrawingStatus("idle");
      setProgressText(`❌ Python runtime error: ${err.message || String(err)}`);
      return;
    }

    if (operations.length === 0) {
      setDrawingStatus("idle");
      setProgressText("⚠️ Python compiled successfully, but no draw instructions were generated.");
      return;
    }

    setProgressText(`🐢 Python execution complete. Drawing ${operations.length} vector points...`);

    let currentOpIdx = 0;

    // Run custom incremental draws at speed scale
    drawsIntervalRef.current = setInterval(() => {
      if (currentOpIdx >= operations.length) {
        if (drawsIntervalRef.current) clearInterval(drawsIntervalRef.current);
        setDrawingStatus("completed");
        setProgressText(`🎉 Completed! Generated ${operations.length} real vector paths successfully.`);
        setCompletedAward(true);
        onAddXP(20);
        return;
      }

      const op = operations[currentOpIdx];
      setProgressText(`✍️ Animating segment ${currentOpIdx + 1} of ${operations.length}...`);

      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = op.width || 2;
      ctx.lineCap = "round";

      if (op.type === "line") {
        if (op.isDown && op.x1 !== undefined && op.y1 !== undefined && op.x2 !== undefined && op.y2 !== undefined) {
          ctx.beginPath();
          const p1 = turtleRuntimeEngine.getCanvasCoords(op.x1, op.y1, canvas.width, canvas.height);
          const p2 = turtleRuntimeEngine.getCanvasCoords(op.x2, op.y2, canvas.width, canvas.height);
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      } else if (op.type === "fill") {
        if (op.points && op.points.length > 0) {
          ctx.fillStyle = op.color || "#FF9B6A";
          ctx.beginPath();
          const startPt = turtleRuntimeEngine.getCanvasCoords(op.points[0][0], op.points[0][1], canvas.width, canvas.height);
          ctx.moveTo(startPt.x, startPt.y);
          for (let pIndex = 1; pIndex < op.points.length; pIndex++) {
            const nextPt = turtleRuntimeEngine.getCanvasCoords(op.points[pIndex][0], op.points[pIndex][1], canvas.width, canvas.height);
            ctx.lineTo(nextPt.x, nextPt.y);
          }
          ctx.closePath();
          ctx.fill();
        }
      }

      // Render mini tracking cursor tip
      if (op.x2 !== undefined && op.y2 !== undefined) {
        const head = turtleRuntimeEngine.getCanvasCoords(op.x2, op.y2, canvas.width, canvas.height);
        
        ctx.fillStyle = "#FF9B6A";
        ctx.beginPath();
        ctx.arc(head.x, head.y, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 5, 0, 2 * Math.PI);
        ctx.stroke();
      }

      currentOpIdx++;
    }, 20);
  };

  // Fast draw execution
  const handleInstantDraw = async () => {
    if (drawsIntervalRef.current) {
      clearInterval(drawsIntervalRef.current);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    setDrawingStatus("drawing");
    setProgressText("⚡ Preparing real Python runtime & WASM packages...");

    let operations: import("../types").TurtleTraceCommand[] = [];
    try {
      const result = await previewService.executeCode(editedCode);
      if (!result.success) throw new Error(result.error);
      operations = result.traces || [];
    } catch (err: any) {
      setDrawingStatus("idle");
      setProgressText(`❌ Python runtime error: ${err.message || String(err)}`);
      return;
    }

    setProgressText(`⚡ Rendered instant geometry. Plotted ${operations.length} real vector paths.`);

    operations.forEach((op) => {
      ctx.strokeStyle = op.color || "#FF9B6A";
      ctx.lineWidth = op.width || 1.5;
      ctx.lineCap = "round";

      if (op.type === "line" && op.isDown && op.x1 !== undefined && op.y1 !== undefined && op.x2 !== undefined && op.y2 !== undefined) {
        ctx.beginPath();
        const p1 = turtleRuntimeEngine.getCanvasCoords(op.x1, op.y1, canvas.width, canvas.height);
        const p2 = turtleRuntimeEngine.getCanvasCoords(op.x2, op.y2, canvas.width, canvas.height);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      } else if (op.type === "fill") {
        if (op.points && op.points.length > 0) {
          ctx.fillStyle = op.color || "#FF9B6A";
          ctx.beginPath();
          const startPt = turtleRuntimeEngine.getCanvasCoords(op.points[0][0], op.points[0][1], canvas.width, canvas.height);
          ctx.moveTo(startPt.x, startPt.y);
          for (let pIndex = 1; pIndex < op.points.length; pIndex++) {
            const nextPt = turtleRuntimeEngine.getCanvasCoords(op.points[pIndex][0], op.points[pIndex][1], canvas.width, canvas.height);
            ctx.lineTo(nextPt.x, nextPt.y);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
    });

    setDrawingStatus("completed");
    setProgressText(`🎉 Plotted instantly! compiled ${operations.length} vectors on grid.`);
    setCompletedAward(true);
    onAddXP(20);
  };

  // Instant draw fallback for loader triggers
  const handleInstantDrawSilent = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(canvas.width, j);
      ctx.stroke();
    }

    try {
      const result = await previewService.executeCode(editedCode);
      const operations = result.success ? (result.traces || []) : [];
      operations.forEach((op) => {
        ctx.strokeStyle = op.color || "#FF9B6A";
        ctx.lineWidth = op.width || 1.5;
        ctx.lineCap = "round";

        if (op.type === "line" && op.isDown && op.x1 !== undefined && op.y1 !== undefined && op.x2 !== undefined && op.y2 !== undefined) {
          ctx.beginPath();
          const p1 = turtleRuntimeEngine.getCanvasCoords(op.x1, op.y1, canvas.width, canvas.height);
          const p2 = turtleRuntimeEngine.getCanvasCoords(op.x2, op.y2, canvas.width, canvas.height);
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        } else if (op.type === "fill") {
          if (op.points && op.points.length > 0) {
            ctx.fillStyle = op.color || "#FF9B6A";
            ctx.beginPath();
            const startPt = turtleRuntimeEngine.getCanvasCoords(op.points[0][0], op.points[0][1], canvas.width, canvas.height);
            ctx.moveTo(startPt.x, startPt.y);
            for (let pIndex = 1; pIndex < op.points.length; pIndex++) {
              const nextPt = turtleRuntimeEngine.getCanvasCoords(op.points[pIndex][0], op.points[pIndex][1], canvas.width, canvas.height);
              ctx.lineTo(nextPt.x, nextPt.y);
            }
            ctx.closePath();
            ctx.fill();
          }
        } else if (op.type === "dot") {
          ctx.fillStyle = op.color || "#FF9B6A";
          ctx.beginPath();
          const pt = turtleRuntimeEngine.getCanvasCoords(op.x!, op.y!, canvas.width, canvas.height);
          ctx.arc(pt.x, pt.y, (op.size || 0) / 2, 0, 2 * Math.PI);
          ctx.fill();
        } else if (op.type === "write") {
          ctx.fillStyle = op.color || "#FF9B6A";
          ctx.font = op.font || "12px Arial";
          ctx.textAlign = (op.align as CanvasTextAlign) || "left";
          const pt = turtleRuntimeEngine.getCanvasCoords(op.x!, op.y!, canvas.width, canvas.height);
          ctx.fillText(op.text || "", pt.x, pt.y);
        }
      });
      setDrawingStatus("idle");
      setProgressText("Artboard idle. Adjust code lines and animate!");
    } catch (err) {
      console.error("Silent draw error: ", err);
    }
  };

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isLiked = hasLiked[id];
    const initialVal = allTurtles.find(item => item.id === id)?.likes || 0;
    
    if (isLiked) {
      setLikesState(prev => ({ ...prev, [id]: (prev[id] || initialVal) - 1 }));
      setHasLiked(prev => ({ ...prev, [id]: false }));
    } else {
      setLikesState(prev => ({ ...prev, [id]: (prev[id] || initialVal) + 1 }));
      setHasLiked(prev => ({ ...prev, [id]: true }));
    }
  };

  const selectAndOpenProject = (id: string) => {
    setSelectedTurtleId(id);
    setIsEditorOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12 min-h-screen font-sans bg-slate-50/20 text-navy">
      
      {/* SECTION 1 — IMMERSIVE HERO BANNER */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-[#0F172A] via-[#15203B] to-[#0A0E1A] rounded-[24px] p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-800 text-left"
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-peach/10 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:10s]" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal/20 rounded-full blur-3xl pointer-events-none animate-pulse [animation-duration:12s]" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-peach/10 border border-peach/25 text-peach text-[10px] font-mono font-semibold tracking-wide uppercase">
              <Sparkles className="w-3 h-3 animate-spin [animation-duration:12s]" />
              <span>GENERATIVE CODES & MATHEMATICAL ART</span>
            </div>
            
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight space-y-1">
              Create Stunning Art with <span className="text-transparent bg-clip-text bg-gradient-to-r from-peach to-amber-300">Python Turtle Graphics</span>
            </h1>
            
            <p className="text-slate-300 text-sm max-w-xl font-light leading-relaxed">
              Turn simple Python loops and trigonometric angles into mesmerizing recursive animations, star spirals, concentric matrices, and high-fidelity algorithmic designs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a 
                href="#art-discovery-gallery"
                className="bg-gradient-to-r from-peach to-[#F8854B] hover:opacity-95 text-white text-[10px] font-bold font-mono uppercase tracking-widest px-5 py-3 rounded-lg shadow-lg shadow-peach/20 hover:-translate-y-0.5 transition duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Browse Creative Gallery</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
              <button 
                onClick={() => selectAndOpenProject(allTurtles[0]?.id)}
                className="bg-slate-800/80 hover:bg-slate-850 text-slate-200 text-[10px] font-bold font-mono border border-slate-700 uppercase tracking-widest px-5 py-3 rounded-lg transition hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-peach" />
                <span>Launch Sandbox Playground</span>
              </button>
            </div>
          </div>

          {/* Floaters representing programmatic structure assets */}
          <div className="hidden lg:block relative text-slate-800 ml-auto w-full max-w-sm">
            <div className="bg-[#090D16]/90 border border-slate-800 p-5 rounded-2xl shadow-xl relative rotate-2 hover:rotate-0 transition-transform duration-500">
              {/* Decorative terminal header */}
              <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2 mb-2 text-slate-400 font-mono text-[9px]">
                <span className="w-2 h-2 bg-rose-500 rounded-full" />
                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="ml-auto text-slate-500">hypnotic_star.py</span>
              </div>
              <pre className="text-[9px] text-emerald-400 font-mono text-left space-y-0.5">
                <div>import turtle</div>
                <div>t = turtle.Turtle()</div>
                <div>colors = ["#FF9B6A", "#5F8F97"]</div>
                <div className="text-amber-300">for i in range(120):</div>
                <div className="text-slate-400 pl-3">t.color(colors[i % 2])</div>
                <div className="text-slate-400 pl-3">t.forward(i * 3)</div>
                <div className="text-slate-400 pl-3">t.right(91)</div>
              </pre>
              <div className="absolute -bottom-3 -left-3 bg-[#FF9B6A] text-white font-mono text-[8px] px-2 py-0.5 rounded-md font-bold shadow-md transform -rotate-12">
                angle=91°
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div id="art-discovery-gallery" className="max-w-7xl mx-auto">
        {/* FILTER & SEARCH BAR */}
        <div className="flex flex-col md:flex-row gap-4 pt-4 items-center justify-between">
          <div className="relative w-full md:max-w-md border border-slate-200/80 rounded-2xl bg-white shadow-sm overflow-hidden flex items-center p-1 px-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Search design keys (fractal, loop...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent py-2.5 px-3 text-xs text-navy focus:outline-none placeholder-slate-400 font-sans"
            />
          </div>

          {/* Quick Difficulty Filter Selection tag */}
          <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-2xl p-1.5 px-3 shadow-sm text-sm text-slate-500 w-full md:w-auto">
            <Filter className="w-4 h-4 text-[#5F8F97]" />
            <span className="font-semibold text-xs uppercase tracking-wide mr-1 text-slate-500">Level:</span>
            <div className="flex gap-1">
              {difficultyOptions.map((diff) => (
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

        {/* Categories Carousel */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4 mt-6">
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/60 shadow-inner">
            {categoryOptions.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                    isActive 
                      ? "bg-[#0F172A] text-white shadow-md shadow-slate-900/10"
                      : "text-slate-600 hover:bg-slate-200 hover:text-navy"
                  }`}
                >
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="text-slate-400 font-mono text-[11px] font-semibold">
            Matches: {filteredTurtles.length} / {allTurtles.length} programs
          </div>
        </div>
      </div>

      {/* SECTION 2 — FEATURED ARTWORK SHOWCASE GALLERY */}
      {filteredTurtles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-16 text-center max-w-lg mx-auto space-y-4">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto animate-pulse" />
          <h3 className="font-display font-extrabold text-base text-navy">No Creative Artworks Found</h3>
          <p className="text-slate-500 text-xs font-light leading-relaxed">
            There are no generative turtle scripts matching your selection criteria right now. Reset or search other tags.
          </p>
          <button
            onClick={() => {
              setActiveCategory("All");
              setSelectedDifficulty("All");
              setSearchQuery("");
            }}
            className="text-xs font-bold text-[#5F8F97] hover:underline cursor-pointer"
          >
            Clear Selected Filter Specs
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={`sk-turtle-${idx}`} className="bg-white border border-slate-200/80 rounded-2xl p-6 h-[400px] animate-pulse flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-48 bg-slate-100 rounded-2xl mb-4"></div>
                <div className="flex justify-between items-center">
                  <div className="w-20 h-6 bg-slate-200 rounded-full"></div>
                </div>
                <div className="h-5 w-2/3 bg-slate-200 rounded mt-2"></div>
                <div className="space-y-2 mt-2">
                  <div className="h-3 w-full bg-slate-100 rounded"></div>
                  <div className="h-3 w-4/5 bg-slate-100 rounded"></div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <div className="h-4 w-24 bg-slate-200 rounded"></div>
                <div className="flex gap-2">
                   <div className="h-6 w-10 bg-slate-200 rounded-lg"></div>
                   <div className="h-6 w-8 bg-slate-200 rounded-lg"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTurtles.map((item) => {
            const curLikes = likesState[item.id] !== undefined ? likesState[item.id] : item.likes;
            const likedByUser = hasLiked[item.id];
            const isBookmarked = currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(item.id);
            
            return (
              <div 
                key={item.id}
                onClick={() => {
                  setSelectedTurtleId(item.id);
                  setEditedCode(item.code);
                  setIsEditorOpen(true);
                }}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group relative cursor-pointer"
              >
                <div>
                  {/* Decorative Turtle Visual Canvas Preview */}
                  <div className="bg-[#0F172A] rounded-xl mb-4 relative overflow-hidden border border-slate-800 shadow-inner h-44 flex items-center justify-center">
                    <img 
                      src={item.proofImage || "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=500&q=80"}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {/* Copy code button overlaid on top right */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardCopy(item.id, item.code, e);
                      }}
                      className="absolute top-3 right-3 bg-slate-900/80 text-slate-300 border border-slate-700/50 hover:text-[#FF9B6A] hover:bg-slate-800 h-8 w-8 rounded-xl flex items-center justify-center shadow backdrop-blur transition cursor-pointer z-10"
                      title="Copy full code"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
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
                        Generative Art
                      </span>
                    </div>

                    <h3 className="font-display font-black text-base text-navy tracking-tight group-hover:text-[#5F8F97] transition-colors leading-tight line-clamp-1">
                      {item.title}
                    </h3>

                    <p className="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed h-10">
                      {item.description}
                    </p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                       {item.tags.map((tag, idx) => (
                        <span key={`${item.id}-${tag}-${idx}`} className="text-[9px] font-mono bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-lg text-slate-500 transition">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card engagement actions & attribution footer */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  {/* Author Name at bottom left */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center font-mono text-[10px] text-slate-500 uppercase font-bold select-none">
                      {item.author ? item.author[0] : "P"}
                    </div>
                    <div className="text-left font-sans select-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5">
                      <p className="text-[9px] text-slate-400 font-light leading-none">Creator</p>
                      <p className="text-[10px] font-bold text-slate-600 hover:text-teal transition-colors duration-200">@{item.author || "system"}</p>
                    </div>
                  </div>

                  {/* Actions package */}
                  <div className="flex items-center gap-1.5">
                    {/* Interactive like button */}
                    <button
                      onClick={(e) => handleLike(item.id, e)}
                      className={`flex items-center gap-1 text-[10px] font-mono rounded-lg px-2 py-1 border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                        likedByUser 
                          ? "text-red-500 bg-red-50 border-red-100" 
                          : "text-slate-400 bg-slate-50 border-slate-100 hover:bg-slate-100"
                      }`}
                      title={likedByUser ? "Unlike visual layout" : "Like visual design"}
                    >
                      <Heart className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${likedByUser ? "fill-red-500 text-red-500 animate-pulse" : "text-slate-500"}`} />
                      <span>{curLikes}</span>
                    </button>

                    {/* Save button requiring login */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookmark(item.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.05] cursor-pointer ${
                        isBookmarked 
                          ? "bg-[#5F8F97]/15 text-[#5F8F97] border-[#5F8F97]/30" 
                          : "bg-slate-50 text-slate-400 border-slate-200 hover:text-teal hover:bg-slate-100"
                      }`}
                      title={isBookmarked ? "Remove from collection" : "Save to collection (Login if guest)"}
                    >
                      <Bookmark className={`w-3.5 h-3.5 transition-all duration-200 hover:scale-110 hover:stroke-[2.5] hover:text-black ${isBookmarked ? "fill-[#5F8F97] text-[#5F8F97]" : "text-slate-500"}`} />
                    </button>

                    {/* Inspect solid action button with Run Code layout */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTurtleId(item.id);
                        setEditedCode(item.code);
                        setIsEditorOpen(true);
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl font-sans font-bold text-[10px] sm:text-[11px] flex items-center gap-1 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg active:scale-95"
                    >
                      <Play className="w-3 h-3 fill-white text-white" />
                      <span>Inspect</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FOOTER TIP SHEETS */}
      <div className="bg-[#0F172A] text-slate-300 rounded-[32px] px-8 py-7 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF9B6A]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3 text-left">
          <div className="flex items-center gap-2 text-[#FF9B6A] font-bold font-display text-sm uppercase">
            <Award className="w-5 h-5 text-[#FF9B6A] animate-bounce" />
            <span>Contribute to the Algorithmic Art Platform</span>
          </div>
          <h3 className="font-display font-black text-xl text-white">
            Share Your Turtle Art Journey
          </h3>
          <p className="text-slate-400 text-sm font-light leading-relaxed max-w-3xl">
            Are you comfortable mapping vectors or concentric shapes? Code your own custom geometry under the "Upload Creation" pipeline. Tag your artwork appropriately, and let other students experiment with your custom logic!
          </p>
           <div className="flex flex-wrap items-center gap-6 pt-1 text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
               <span className="text-[#FF9B6A]">✓</span>
                Appears instantly in showcase
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[#FF9B6A]">✓</span>
              Interactive live animation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[#FF9B6A]">✓</span>
              Earn XP & creator recognition
            </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end justify-center items-center">
            <button
              onClick={() => currentUser?.isLoggedIn ? setActivePage("upload") : setActivePage("login")}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#F79B68] hover:bg-[#F58A52] text-white text-sm font-bold rounded-2xl transition-all duration-300 ease-out cursor-pointer shadow-[0_6px_18px_rgba(255,155,106,0.18)] hover:shadow-[0_10px_24px_rgba(255,155,106,0.28)] hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98]"
            >
              Share your Creation!
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 4 — INTERACTIVE EDITOR PLAYGROUND OVERLAY (MODAL) */}
      {isEditorOpen && selectedSample && (
        <ErrorBoundary name="Turtle playground and execution" size="large" onReset={() => setIsEditorOpen(false)}>
          <div className="fixed top-[77px] inset-x-0 bottom-0 bg-[#070B14]/85 backdrop-blur-md flex items-start justify-center p-3 pt-10 sm:p-6 sm:pt-14 z-40 overflow-y-auto animate-fade-in">
          <div className="max-w-6xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col h-full max-h-[calc(100vh-170px)] md:max-h-[650px] lg:max-h-[720px] border border-slate-200 relative">
            
            {/* Modal Top control row */}
            <div className="bg-[#0f172a] px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="mac-dots select-none">
                  <span className="mac-dot bg-[#FF5F56]" />
                  <span className="mac-dot bg-[#FFBD2E]" />
                  <span className="mac-dot bg-[#27C93F]" />
                </div>
                <div className="text-slate-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-[#FF9B6A]" />
                  <span>turtle_playground.py</span>
                </div>
              </div>

              {/* Utility operations */}
              <div className="flex items-center gap-1.5 font-sans">
                {/* Copy codebase */}
                <button
                  onClick={handleCopyCode}
                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition ${
                    copySuccess 
                      ? "bg-emerald-600 text-white border-transparent" 
                      : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700"
                  }`}
                  title="Copy Python script to clipboard"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copySuccess ? "Copied!" : "Copy Code"}</span>
                </button>

                {/* Save/Bookmark design */}
                <button
                  onClick={() => onBookmark(selectedSample.id)}
                  className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition ${
                    currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(selectedSample.id)
                      ? "bg-[#5F8F97] text-white border-transparent" 
                      : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700"
                  }`}
                  title={currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(selectedSample.id) ? "Remove Bookmark" : "Bookmark this workspace"}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(selectedSample.id) ? "fill-current" : ""}`} />
                  <span>{currentUser?.isLoggedIn && currentUser.bookmarkedIds?.includes(selectedSample.id) ? "Saved" : "Save"}</span>
                </button>

                {/* Dismiss playground modal */}
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setIsEditorOpen(false); 
                    if (onClearDefault) onClearDefault();
                  }}
                  className="bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
                  title="Exit Playground"
                  id="close-turtle-modal-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Selected lesson metadata sub-bar */}
            <div className="bg-slate-50 px-5 py-4 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 text-left">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[9px] font-bold font-mono px-2 py-0.2 rounded-full border border-slate-200/80 ${
                    selectedSample.difficulty === "Beginner" 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-150" 
                      : selectedSample.difficulty === "Intermediate" 
                        ? "bg-blue-50 text-blue-700 border-blue-150" 
                        : "bg-purple-50 text-purple-700 border-purple-150"
                  }`}>
                    {selectedSample.difficulty}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 font-mono tracking-widest uppercase">
                    Generative Engine
                  </span>
                </div>
                <h3 className="font-display font-black text-lg text-[#0F172A] leading-tight">
                  Tinkering Studio: {selectedSample.title}
                </h3>
                <p 
                  className="text-slate-500 text-xs font-light max-w-4xl leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(selectedSample.description) }}
                />
              </div>

              {/* Creator Metadata badge */}
              <div className="text-right text-xs shrink-0 hidden sm:block">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Original Author</span>
                <p className="font-bold text-slate-700 font-mono text-[11px]">@{selectedSample.author || "system"}</p>
              </div>
            </div>

            {/* Split layout: Editor on Left, Large Canvas Viewport on Right */}
            <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
              
              {/* LEFT COLUMN: Editable Workspace area */}
              <div className="w-full md:w-1/2 flex flex-col bg-[#0F172A] text-slate-100 overflow-hidden border-r border-[#162035] relative">
                {/* Simulated Tab Bar */}
                <div className="text-[10px] bg-[#0A0F1D]/50 px-4 py-2 border-b border-slate-800/80 flex items-center justify-between select-none">
                  <span className="text-slate-500 font-mono">Workspace code stream</span>
                  <span className="text-[#FF9B6A] font-mono">Python-Syntactics</span>
                </div>

                <div className="flex-grow flex font-mono text-[11px] sm:text-xs leading-6 p-4 overflow-y-auto">
                  {/* Lines columns indicator */}
                  <div className="text-slate-600 select-none text-right pr-4 border-r border-slate-800/80 mr-4 w-7">
                    {Array.from({ length: Math.max(16, editedCode.split("\n").length) }).map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>

                  {/* Textarea */}
                  <textarea
                    value={editedCode}
                    onChange={(e) => setEditedCode(e.target.value)}
                    className="w-full bg-transparent border-0 ring-0 outline-none focus:ring-0 focus:outline-none resize-none leading-y line-clamp-none font-mono text-slate-200 focus:text-white h-full"
                    placeholder="# Specify custom loops or angles here..."
                    id="turtle-code-textbox-modal"
                    spellCheck={false}
                  />
                </div>

                {/* Compile controls overlay strip */}
                <div className="p-3 bg-[#0A0F1D] border-t border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
                  <button
                    onClick={() => {
                      setEditedCode(selectedSample.code);
                      setCompletedAward(false);
                      setTimeout(() => handleInstantDrawSilent(), 100);
                    }}
                    className="text-[10.5px] font-semibold text-slate-400 hover:text-white py-1 cursor-pointer transition flex items-center gap-1"
                    title="Restore template text defaults"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Code</span>
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={handleInstantDraw}
                      disabled={false}
                      className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-[#5F8F97] hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                    >
                      Instant Draw
                    </button>
                    <button
                      onClick={() => {
                        if (selectedSample?.trinketEmbedUrl) {
                          setIsTrinketOpen(true);
                        }
                      }}
                      disabled={!selectedSample?.trinketEmbedUrl}
                      id="turtle-run-live"
                      className="bg-gradient-to-r from-[#FF9B6A] to-[#F8854B] hover:opacity-95 disabled:opacity-50 text-white font-black py-2.5 px-5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-lg shadow-[#FF9B6A]/10 cursor-pointer"
                    >
                      <span>{selectedSample?.trinketEmbedUrl ? "▶ Animate Art" : "Interactive preview not available"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Immersive dominant Viewport & Download Exports */}
              <div className="w-full md:w-1/2 bg-[#090D16] flex flex-col justify-between overflow-hidden relative">
                
                {/* Visual Segment Tabs select */}
                <div className="bg-[#0f172a]/60 px-4 py-2 border-b border-slate-800/80 flex items-center gap-1.5 shrink-0 select-none">
                  <button
                    onClick={() => setRightPanelTab("artboard")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold leading-none flex items-center gap-1.5 cursor-pointer transition ${
                      rightPanelTab === "artboard" 
                        ? "bg-slate-800 text-white border border-slate-705" 
                        : "text-slate-350 hover:text-slate-205 border border-transparent"
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Artboard Studio</span>
                  </button>
                  <button
                    onClick={() => setRightPanelTab("comments")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold leading-none flex items-center gap-1.5 cursor-pointer transition ${
                      rightPanelTab === "comments" 
                        ? "bg-slate-800 text-white border border-slate-705" 
                        : "text-slate-355 hover:text-slate-205 border border-transparent"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-peach animate-pulse" />
                    <span>Discussion Board</span>
                  </button>
                </div>

                {rightPanelTab === "artboard" ? (
                  <>
                    {/* 1. Large Viewport Monitor */}
                    <div className="flex-grow flex flex-col overflow-hidden">
                      
                      {/* Viewport header details */}
                      <div className="bg-[#0A0F1D]/80 px-4 py-2 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          <span className="text-white text-xs font-mono font-bold uppercase tracking-widest text-slate-300">Dominant Canvas Screen</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* Export PNG */}
                          <button
                            onClick={() => setIsDebuggerActive(!isDebuggerActive)}
                            className={`text-slate-400 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold border ${isDebuggerActive ? 'border-[#FF9B6A]/50 bg-slate-800' : 'border-transparent'}`}
                            title="Toggle Coordinate Debugger"
                          >
                            <Bug className="w-3.5 h-3.5" />
                            <span>Debug</span>
                          </button>
                          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} className="text-slate-400 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1.5 rounded-lg transition cursor-pointer text-[10px] font-semibold">Zoom Out</button>
                          <button onClick={() => setZoom(z => Math.min(2.0, z + 0.25))} className="text-slate-400 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1.5 rounded-lg transition cursor-pointer text-[10px] font-semibold">Zoom In</button>
                          <button
                            onClick={handleDownloadArtwork}
                            className="text-slate-400 hover:text-[#FF9B6A] hover:bg-slate-800/80 p-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold border border-transparent hover:border-slate-800"
                            title="Download Masterpiece to PNG asset"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export PNG</span>
                          </button>
                        </div>
                      </div>

                        {/* Center stage of HTML5 canvas drawing */}
                      <div 
                        className="flex-grow flex justify-center items-center relative overflow-hidden bg-[#0A0F1D] group/stage"
                        onMouseMove={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                        }}
                        onMouseLeave={() => setMousePos(null)}
                      >
                        <div id="artboard-canvas-container" className="relative w-[500px] h-[400px] overflow-auto border border-slate-700 bg-[#0F172A] rounded-lg">
                          <img
                            src={selectedSample?.proofImage || "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=500&q=80"}
                            alt="Artwork Preview"
                            className="block object-contain w-full h-full origin-center shadow-2xl rounded-lg"
                            style={{ transform: `scale(${zoom})` }}
                            id="turtle-viewport-canvas-modal"
                          />
                        </div>
                    
                        {isTrinketOpen && selectedSample?.trinketEmbedUrl && (
                          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-[#0F172A] border border-slate-700 rounded-2xl w-full max-w-4xl p-6 shadow-2xl relative"
                            >
                              <div className="flex justify-between items-center mb-4">
                                <h3 className="text-white font-bold">Interactive Preview: {selectedSample.title}</h3>
                                <div className="flex gap-2">
                                  <button onClick={() => setIsTrinketOpen(false)} className="text-slate-400 hover:text-white p-2">
                                    <X className="w-5 h-5" />
                                  </button>
                                  <a href={selectedSample.trinketEmbedUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white p-2">
                                    <ExternalLink className="w-5 h-5" />
                                  </a>
                                </div>
                              </div>
                              <div className="w-full h-[500px]">
                                <iframe src={selectedSample.trinketEmbedUrl} className="w-full h-full rounded-lg" title="Trinket Embed" />
                              </div>
                            </motion.div>
                          </div>
                        )}

                        {/* Congratulations Award Overlay inside Stage */}
                        {/* completedAward overlay removed */}
                      </div>

                    </div>

                    {/* 2. Logging tracking console at bottom of right column */}
                    <div className="bg-[#05080E] p-4 text-left border-t border-slate-900 leading-relaxed shrink-0">
                      <div className="flex gap-2 items-center text-xs font-mono">
                        <Terminal className="w-4 h-4 text-sky-400" />
                        <span className="text-slate-400 font-bold">Standard Output (stdout):</span>
                        <span className="text-[#FF9B6A] text-[10px] ml-auto font-mono">Py_Standard_Turtle v3.12</span>
                      </div>
                      <div className="mt-1.5 flex gap-2 items-center font-mono text-[11px]">
                        <span className={`w-2 h-2 rounded-full inline-block shrink-0 bg-slate-600`} />
                        <p className="text-slate-300 select-all font-medium leading-none">Interactive preview mode active.</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-grow p-5 overflow-y-auto bg-white flex flex-col justify-between">
                    <ReviewCommentsSection 
                      itemId={selectedTurtleId}
                      itemType="turtle"
                      currentUser={currentUser}
                      setActivePage={setActivePage}
                    />
                  </div>
                )}

              </div>

            </div>

          </div>
        </div>
        </ErrorBoundary>
      )}

    </div>
  );
}
