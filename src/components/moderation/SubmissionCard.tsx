import React, { useState } from "react";
import { 
  Terminal, 
  Palette, 
  Cpu, 
  BookOpen, 
  Code, 
  Check, 
  File, 
  FileText, 
  Paperclip,
  Clock,
  Eye,
  Edit3,
  CheckCircle,
  XSquare,
  Sparkles,
  User,
  ExternalLink
} from "lucide-react";
import { PendingSubmission, DifficultyLevel } from "../../types";
import { renderTiptapContent } from "../TipTapBlogEditor";
import { sanitizeHtml } from "../../utils/sanitize";

export const getTypeIcon = (type: string) => {
  switch (type) {
    case "python":
      return <Terminal className="w-4 h-4 text-emerald-500" />;
    case "turtle":
      return <Palette className="w-4 h-4 text-[#FF9B6A]" />;
    case "project":
      return <Cpu className="w-4 h-4 text-indigo-500" />;
    case "blog":
      return <BookOpen className="w-4 h-4 text-purple-500" />;
    default:
      return <Code className="w-4 h-4 text-slate-500" />;
  }
};

export const getTypeStyle = (type: string) => {
  switch (type) {
    case "python":
      return "bg-emerald-50 border-emerald-100 text-emerald-700";
    case "turtle":
      return "bg-[#FF9B6A]/10 border-[#FF9B6A]/20 text-[#FF9B6A]";
    case "project":
      return "bg-indigo-50 border-indigo-100 text-indigo-700";
    case "blog":
      return "bg-purple-50 border-purple-100 text-purple-700";
    default:
      return "bg-slate-50 border-slate-100 text-slate-700";
  }
};

interface SubmissionCardProps {
  sub: PendingSubmission;
  isSelected: boolean;
  onSelect: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (sub: PendingSubmission) => void;
}

export const SubmissionCard: React.FC<SubmissionCardProps> = ({
  sub,
  isSelected,
  onSelect,
  onApprove,
  onReject,
  onEdit
}) => {
  const { id, title, type, author, submittedAt, data } = sub;
  const difficulty = data.difficulty || "Beginner";
  const category = data.category || (type === "turtle" ? "Canvas Art" : type === "project" ? "App" : "Community");
  const tags = data.tags || [];

  const [previewWorkbookTab, setPreviewWorkbookTab] = useState<"aim" | "assets" | "walkthrough" | "documents" | "preview">("aim");

  const diffColors = {
    Beginner: "bg-emerald-50 text-emerald-750 border-emerald-100",
    Intermediate: "bg-amber-50 text-amber-800 border-amber-100",
    Advanced: "bg-rose-50 text-rose-800 border-rose-100 font-medium"
  };

  return (
    <div 
      className={`bg-white border rounded-3xl p-5.5 md:p-6.5 transition-all text-left space-y-5 cursor-pointer relative group select-none ${
        isSelected 
          ? "border-purple-600 ring-4 ring-purple-50/50 shadow-lg scale-[1.002]" 
          : "border-slate-200/80 hover:border-slate-350 shadow-3xs"
      }`}
      onClick={onSelect}
    >
      {/* Decorative vertical ribbon */}
      <span className={`absolute top-0 left-0 w-1.5 h-full rounded-l-3xl ${
        type === "python" ? "bg-emerald-500" : type === "turtle" ? "bg-[#FF9B6A]" : type === "project" ? "bg-indigo-500" : "bg-purple-500"
      }`} />

      {/* Card Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl border shrink-0 ${getTypeStyle(type)}`}>
            {getTypeIcon(type)}
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-slate-400 font-bold tracking-widest uppercase">
                {type} WORKSPACE
              </span>
              <span className={`text-[9.5px] font-semibold border px-1.5 py-0.5 rounded-md font-mono ${diffColors[difficulty as keyof typeof diffColors]}`}>
                {difficulty}
              </span>
              {category && (
                <span className="text-[9.5px] font-bold text-slate-500 bg-slate-50/70 border border-slate-150 px-1.5 py-0.5 rounded-md font-mono">
                  {category}
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold tracking-tight text-slate-900 group-hover:text-purple-600 transition block mt-0.5">
              {title}
            </h3>
          </div>
        </div>

        {/* Action quick buttons */}
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onEdit(sub)}
            className="p-1 px-2 hover:bg-slate-50 border border-transparent hover:border-slate-150 text-slate-600 hover:text-purple-600 rounded-lg transition text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            title="Edit Submission details raw code in queue"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          <button
            type="button"
            onClick={() => onReject(id)}
            className="p-1 px-[7px] hover:bg-red-50 border border-transparent hover:border-red-150 text-slate-450 hover:text-red-500 rounded-lg transition cursor-pointer"
            title="Reject from submission queue"
          >
            <XSquare className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onApprove(id)}
            className="p-1 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-3xs"
            title="Approve and Publish live to directory"
          >
            <CheckCircle className="w-3 h-3" /> Approve
          </button>
        </div>
      </div>

      {/* Author details strip */}
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100 text-[10.5px] text-slate-400 font-medium select-text">
        <User className="w-3.5 h-3.5 text-slate-405 shrink-0" />
        <p className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[#FF9B6A] hover:underline cursor-pointer font-bold">@{author}</span>
          <span>• Received</span>
          <span className="font-mono text-slate-500">{submittedAt}</span>
          {type === "blog" && data.readTime && (
            <>
              <span>•</span>
              <span className="font-sans text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full text-[10px] font-semibold">{data.readTime}</span>
            </>
          )}
        </p>
      </div>

      {/* Description Concept */}
      <div className="bg-slate-10/50 border border-slate-200/70 rounded-2xl p-4.5 text-xs font-light leading-relaxed text-slate-650 shadow-3xs hover:bg-slate-50 transition">
        <p className="font-bold text-slate-800 uppercase tracking-wide text-[9px] mb-2 font-mono flex items-center gap-1.5">
          <span className="text-indigo-500 font-semibold text-[9.5px]">🎯 {type === "project" ? "Blueprint Mandate & Project Aim" : "Summary Concept Description"}</span>
        </p>
        <p className="text-slate-600 leading-relaxed font-sans text-xs">
          {data.description || data.aimOfProject || data.excerpt || "No summary text detail loaded."}
        </p>
      </div>

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase mr-1.5">Tags:</span>
          {tags.map((tag: string, idx: number) => (
            <span key={idx} className="bg-slate-50 border border-slate-150 text-slate-650 px-2.5 py-0.5 rounded-lg text-[10px] font-medium font-mono">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Expanded detailed preview window */}
      {isSelected && (
        <div className="space-y-5 pt-4 border-t border-slate-100 animate-fade-in" onClick={(e) => e.stopPropagation()}>
          <style>{`
            .admin-blog-preview.word-document-editor h2 {
              font-size: 1.25rem;
              font-weight: 700;
              color: #0f172a;
              margin-top: 1.5rem;
              margin-bottom: 0.75rem;
              border-bottom: 1px solid #f1f5f9;
              padding-bottom: 0.25rem;
            }
            .admin-blog-preview.word-document-editor p {
              margin-bottom: 0.9rem;
              line-height: 1.7;
              color: #334155;
            }
            .admin-blog-preview.word-document-editor blockquote {
              border-left: 4px solid #a855f7;
              background-color: #faf5ff;
              padding: 0.75rem 1rem;
              border-radius: 0 0.5rem 0.5rem 0;
              font-style: italic;
              color: #581c87;
              margin: 1rem 0;
            }
          `}</style>
          
          {/* PYTHON EXCLUSIVE */}
          {type === "python" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Verified code snapshot review:</span>
                <div className="bg-[#090D16] border border-slate-800 rounded-2xl p-4 text-[11px] font-mono leading-relaxed text-emerald-400 max-h-72 overflow-y-auto shadow-inner relative select-text">
                  <div className="flex justify-between text-slate-500 border-b border-slate-800 pb-1.5 mb-2 text-[9px] select-none">
                    <span>main.py Preview</span>
                    <span>Python 3 Standard</span>
                  </div>
                  <pre className="whitespace-pre overflow-x-auto select-all selection:bg-emerald-500/20">{data.code || "# No script sequence present."}</pre>
                </div>
              </div>

              {data.outputProofText && (
                <div className="space-y-1 select-text">
                  <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Standard prints verification verification trace:</span>
                  <div className="bg-emerald-500/[0.04] border border-emerald-100 p-4.5 rounded-2xl text-[11px] font-mono text-emerald-800 shadow-3xs leading-relaxed overflow-x-auto">
                    <span className="font-sans font-bold text-[9px] uppercase tracking-wider text-slate-450 block mb-1">Standard Console Capture:</span>
                    <pre className="whitespace-pre">{data.outputProofText}</pre>
                  </div>
                </div>
              )}

              {data.uploadedFiles && data.uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Submitted Workbook Scripts ({data.uploadedFiles.length})</span>
                  <div className="flex flex-wrap gap-2">
                    {data.uploadedFiles.map((file: any, i: number) => (
                      <div key={i} className="text-xs bg-slate-50 border border-slate-200/60 rounded-xl p-2 px-3 flex items-center gap-2 font-mono">
                        <File className="w-4 h-4 text-slate-450" />
                        <div>
                          <span className="text-slate-700 block text-[11px] font-bold">{file.name}</span>
                          <span className="text-[9px] text-slate-400 block font-light">{file.size} • {file.type || "Source"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TURTLE CANVAS EXCLUSIVE */}
          {type === "turtle" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Neon coordinate generative canvas:</span>
                <div className="w-full h-56 bg-[#040812] rounded-2xl border border-orange-500/15 shadow-md relative flex items-center justify-center overflow-hidden group">
                  {data.proofImage ? (
                    <img 
                      src={data.proofImage} 
                      alt="Generative Canvas Geometry View" 
                      className="w-full h-full object-cover relative z-10 transition duration-350"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-center relative z-10 space-y-3 p-4">
                      <div className="w-12 h-12 border-2 border-dashed border-[#FF9B6A]/30 rounded-full animate-spin mx-auto opacity-75" />
                      <span className="text-[10px] bg-slate-900 border border-slate-800 text-orange-400 font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-md block">
                        Interactive Art Canvas Sandbox
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-2.5 left-2.5 text-[9px] font-mono text-orange-400 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded shadow-sm">
                    Turtle speed(0) active
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Drawing sequence code execution review:</span>
                <div className="bg-[#090D16] border border-slate-800 rounded-2xl p-4 text-[11px] font-mono leading-relaxed text-[#FF9B6A] max-h-56 overflow-y-auto shadow-inner select-text">
                  <div className="flex justify-between text-slate-500 border-b border-slate-850 pb-1 text-[9px] mb-2 font-mono">
                    <span>turtle_render.py</span>
                    <span>Generative loops</span>
                  </div>
                  <pre className="whitespace-pre overflow-x-auto select-all">{data.code || "# No Draw commands recorded."}</pre>
                </div>
              </div>

              {data.coordFiles && data.coordFiles.length > 0 && (
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Generative Artwork Coordinate Handouts ({data.coordFiles.length})</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {data.coordFiles.map((file: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0 text-left">
                          <FileText className="w-4 h-4 text-orange-450 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-slate-700 truncate">{file.name}</p>
                            <p className="text-[8.5px] font-mono text-slate-400">{file.size} • JSON vectors</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PROJECT EXCLUSIVE CO-BLUEPRINTS */}
          {type === "project" && (
            <div className="space-y-6">
              {((data.outputProofImage && data.outputProofImage !== "") || (data.proofMediaList && data.proofMediaList.length > 0)) && (
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Visual proof screenshots:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                    {data.outputProofImage && (
                      <div className="border border-slate-250/60 rounded-2xl overflow-hidden p-1 bg-white hover:border-slate-350 transition shadow-3xs">
                        <div className="relative h-44 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                          <img src={data.outputProofImage} alt="Cover proof" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="text-[9px] bg-slate-50 border-t border-slate-100 px-3 py-1.5 font-bold text-slate-500 text-center font-mono truncate uppercase">
                          🖼️ Primary Proof Image
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Multi Tab Workbook */}
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Student multi-tab workbook simulator:</span>
                <div className="border border-slate-200 rounded-2xl bg-white shadow-3xs overflow-hidden">
                  <div className="bg-slate-50 border-b border-slate-200 p-2 flex gap-2 overflow-x-auto text-[10px] font-mono font-bold select-none">
                    {[
                      { id: "aim", label: "🎯 Objective Project aim" },
                      { id: "assets", label: "📁 Files Workspace files" },
                      { id: "walkthrough", label: "📜 Lecture Walkthrough steps" },
                      { id: "documents", label: "📄 Handout worksheets" },
                      { id: "preview", label: "💻 Output Terminal trace" }
                    ].map((tab) => (
                      <button
                        type="button"
                        key={tab.id}
                        onClick={() => setPreviewWorkbookTab(tab.id as any)}
                        className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition ${
                          previewWorkbookTab === tab.id 
                            ? "bg-[#090D16] text-white" 
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-4.5 font-sans min-h-[160px] text-xs leading-relaxed text-slate-650 bg-white">
                    {previewWorkbookTab === "aim" && (
                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-indigo-600 block uppercase tracking-wider mb-1">Detailed Goal & Scope:</span>
                          <p className="text-slate-600 italic">
                            "{data.aimOfProject || data.description || "Project goals mandate not registered explicitly."}"
                          </p>
                        </div>
                      </div>
                    )}

                    {previewWorkbookTab === "assets" && (
                      <div className="space-y-2">
                        {data.assets && data.assets.length > 0 ? (
                          <div className="border border-slate-150 rounded-xl overflow-hidden shadow-4xs bg-white text-left">
                            <table className="w-full text-left text-[11px] font-sans">
                              <thead className="bg-slate-50 border-b border-slate-150 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-450">
                                <tr>
                                  <th className="p-2.5">File Path</th>
                                  <th className="p-2.5">Type</th>
                                  <th className="p-2.5">Size</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 font-light text-slate-650">
                                {data.assets.map((as: any, idx: number) => (
                                  <tr key={idx} className="hover:bg-slate-50/50 transition">
                                    <td className="p-2.5 font-mono text-indigo-600 font-bold truncate max-w-[150px]">{as.path}</td>
                                    <td className="p-2.5">
                                      <span className="bg-slate-100 border border-slate-250 px-1.5 py-0.5 rounded text-[8.5px] font-bold font-mono text-slate-500">{as.type}</span>
                                    </td>
                                    <td className="p-2.5 font-mono text-slate-400">{as.size}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-slate-400 italic text-center py-4">No associated workspace assets assets discovered.</p>
                        )}
                      </div>
                    )}

                    {previewWorkbookTab === "walkthrough" && (
                      <div className="space-y-3">
                        {data.steps && data.steps.length > 0 ? (
                          <div className="space-y-3">
                            {data.steps.map((st: any, idx: number) => (
                              <div key={idx} className="border border-slate-150 rounded-xl p-3 bg-slate-50/40 hover:bg-slate-50 transition text-left">
                                <div className="flex items-center gap-2 mb-1.5">
                                  <span className="bg-indigo-50 border border-indigo-150 text-indigo-700 font-mono text-[9px] font-bold px-2 py-0.5 rounded">
                                    MODULE STEP {idx + 1}
                                  </span>
                                  <h5 className="text-[11px] font-extrabold text-slate-800 truncate">{st.title}</h5>
                                </div>
                                <p className="text-slate-550 text-[11px] font-light font-sans whitespace-pre-wrap leading-relaxed pl-1">
                                  {st.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 italic text-center py-5">No structural worksheet lesson checkpoints loaded.</p>
                        )}
                      </div>
                    )}

                    {previewWorkbookTab === "documents" && (
                      <div className="space-y-2">
                        {data.documents && data.documents.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {data.documents.map((doc: any, i: number) => (
                              <div key={i} className="flex items-center justify-between p-2.5 border border-slate-200 rounded-xl bg-slate-50/50 hover:border-slate-350 hover:bg-white transition text-left">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-4 h-4 text-indigo-650 shrink-0" />
                                  <div className="leading-none min-w-0">
                                    <h6 className="text-[11px] font-extrabold text-slate-800 truncate block mb-1">{doc.title}</h6>
                                    <span className="text-[8.5px] font-mono text-slate-400 block">{doc.filename} • {doc.size}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 italic text-center py-4">No handlers workspace worksheets connected.</p>
                        )}
                      </div>
                    )}

                    {previewWorkbookTab === "preview" && (
                      <div className="space-y-2 select-text">
                        {data.interactivePreviewLog && data.interactivePreviewLog.length > 0 ? (
                          <div className="bg-[#05080E] border border-slate-800 text-emerald-400 p-4 rounded-xl text-left overflow-x-auto text-[9.5px] font-mono max-h-36 leading-relaxed shadow-inner">
                            {data.interactivePreviewLog.map((log: string, k: number) => (
                              <div key={k} className="whitespace-pre">{log}</div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400 font-mono text-center text-[10px] py-4 bg-slate-950 rounded-xl border border-slate-900 text-slate-550">
                            $ No program execution traces standard logs recorded.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Code Panel */}
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Underlying blueprint orchestrator blueprint code:</span>
                <div className="bg-[#090D16] text-[#F8F8F2] font-mono border border-slate-800 rounded-2xl p-4.5 text-[11px] leading-relaxed max-h-60 overflow-y-auto shadow-inner select-text">
                  <div className="flex justify-between text-slate-550 border-b border-slate-850 pb-1.5 text-[9px] mb-2 font-mono">
                    <span>blueprint_orchestration.py</span>
                  </div>
                  <pre className="whitespace-pre overflow-x-auto select-all">{data.sourceCode || "# No orchestrator commands present."}</pre>
                </div>
              </div>
            </div>
          )}

          {/* BLOG EXCLUSIVE MARKDOWN VIEW */}
          {type === "blog" && (
            <div className="space-y-6">
              <div className="space-y-2 select-text">
                <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Published article draft draft view:</span>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-4xs text-slate-800 max-h-96 overflow-y-auto">
                  <div 
                    className="admin-blog-preview word-document-editor prose prose-slate max-w-none text-xs leading-relaxed font-sans"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(renderTiptapContent(data.content || "")) }}
                  />
                </div>
              </div>

              {data.uploadedFiles && data.uploadedFiles.length > 0 && (
                <div className="space-y-2.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">Attached classroom files ({data.uploadedFiles.length})</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                    {data.uploadedFiles.map((file: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl shadow-4xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-1.5 bg-purple-50 text-purple-600 border border-purple-100 rounded-lg shrink-0">
                            <Paperclip className="w-3.5 h-3.5" />
                          </div>
                          <div className="text-left min-w-0">
                            <p className="text-[11.5px] font-bold text-slate-850 truncate max-w-[135px] leading-tight block">{file.name}</p>
                            <p className="text-[9px] font-mono text-slate-400 leading-none">{file.size} • {file.type || "Asset file"}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
