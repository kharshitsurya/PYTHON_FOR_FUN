import React, { useState } from "react";
import { Terminal, Clock, Edit2, Trash2, Globe, Lock, Link, Eye, Play, Save, X } from "lucide-react";
import { CommunitySubmission, PendingSubmission, PythonCodeExample } from "../../types";
import { CONTENT_TYPES } from "../../constants/contentTypes";

interface CreationsWidgetProps {
  totalUploadCount: number;
  userPending: PendingSubmission[];
  userUploads: CommunitySubmission[];
  userCreatorCodes?: PythonCodeExample[];
  setActivePage: (p: string) => void;
  onDeletePythonCode?: (id: string) => Promise<void>;
  onUpdatePythonCode?: (id: string, updates: Partial<PythonCodeExample>) => Promise<void>;
}

export const CreationsWidget: React.FC<CreationsWidgetProps> = ({
  totalUploadCount,
  userPending,
  userUploads,
  userCreatorCodes = [],
  setActivePage,
  onDeletePythonCode,
  onUpdatePythonCode
}) => {
  // Modal Editor state
  const [editingCode, setEditingCode] = useState<PythonCodeExample | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDifficulty, setEditDifficulty] = useState<any>("Beginner");
  const [editCodeStr, setEditCodeStr] = useState("");
  const [editStatus, setEditStatus] = useState<"draft" | "pending_review" | "published" | "rejected">("published");
  const [editOutputProof, setEditOutputProof] = useState("");
  
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const pythonCategories = ["Basics", "Turtle Graphics", "Algorithms", "Data Science", "General"];

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCode || !onUpdatePythonCode) return;

    setIsSaving(true);
    try {
      await onUpdatePythonCode(editingCode.id, {
        title: editTitle,
        description: editDesc,
        category: editCategory,
        difficulty: editDifficulty,
        code: editCodeStr,
        status: editStatus,
        outputProofText: editOutputProof
      });
      setEditingCode(null);
    } catch (err) {
      console.error("Save edit error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-left">
      <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
        <Terminal className="w-5 h-5 text-teal" />
        <span>Your Uploaded Materials ({totalUploadCount})</span>
      </h2>

      {totalUploadCount === 0 ? (
        <div className="hand-dash p-8 text-center text-slate-400 rounded-xl bg-slate-50 border border-dashed border-slate-205">
          <p className="text-xs font-semibold text-slate-600">No creations published yet.</p>
          <p className="text-[10px] font-light mt-0.5 text-slate-415">Publish your code using uploads layouts to share with other students!</p>
          <button
            type="button"
            onClick={() => setActivePage("upload")}
            className="sketch-button-secondary text-[10px] py-1 px-3 mt-3 cursor-pointer shadow-3xs"
            id="dashboard-upload-now-cta"
          >
            Upload now
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 1. Supabase-persisted Creator Python Codes */}
          {userCreatorCodes.filter((item, index, self) => self.findIndex(t => t.id === item.id) === index).map((code) => (
            <div key={code.id} className="bg-white border border-slate-150 hover:border-[#5F8F97]/45 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs transition hover:bg-slate-50/50">
              <div className="space-y-1.5 text-left min-w-0 flex-1 pr-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-sans font-bold text-xs text-navy leading-none truncate">{code.title}</h4>
                  <span className="text-[8px] bg-[#5F8F97]/10 text-[#5F8F97] py-0.5 px-1.5 border border-[#5F8F97]/20 rounded font-bold font-mono uppercase">
                    Python Code
                  </span>
                  {code.status === "draft" ? (
                    <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 font-mono leading-none">
                       <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                       <span>Draft</span>
                     </span>
                  ) : code.status === "pending_review" ? (
                    <span className="text-[8px] bg-indigo-50 text-indigo-700 border border-indigo-200 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 font-mono leading-none">
                       <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
                       <span>Awaiting Approval</span>
                     </span>
                  ) : code.status === "rejected" ? (
                    <span className="text-[8px] bg-rose-50 text-rose-700 border border-rose-200 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 font-mono leading-none">
                       <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                       <span>Rejected</span>
                     </span>
                  ) : (
                    <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 font-mono leading-none">
                       <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                       <span>Published</span>
                     </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 leading-normal line-clamp-1 italic">{code.description}</p>
                <div className="flex items-center gap-2 text-[8.5px] text-slate-400 font-mono">
                  <span>Category: <strong>{code.category}</strong></span>
                  <span>•</span>
                  <span>Difficulty: <strong>{code.difficulty}</strong></span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCode(code);
                    setEditTitle(code.title);
                    setEditDesc(code.description);
                    setEditCategory(code.category || "General");
                    setEditDifficulty(code.difficulty);
                    setEditCodeStr(code.code);
                    setEditStatus(code.status || "published");
                    setEditOutputProof(code.outputProofText || "");
                  }}
                  className="p-1 px-2.5 py-1.5 text-slate-600 hover:text-[#5F8F97] hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center gap-1 text-[10px] font-bold transition shadow-3xs cursor-pointer"
                  title="Modify Post Configurations"
                >
                  <Edit2 className="w-3 h-3 text-teal" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === code.id ? (
                  <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 p-1 rounded-lg animate-fade-in text-[9px]">
                    <span className="font-semibold text-rose-700 px-1 py-0.5">Sure?</span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (onDeletePythonCode) {
                          setIsDeleting(true);
                          await onDeletePythonCode(code.id);
                          setIsDeleting(false);
                          setConfirmDeleteId(null);
                        }
                      }}
                      disabled={isDeleting}
                      className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded select-none cursor-pointer"
                    >
                      {isDeleting ? "Busy" : "Yes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(code.id)}
                    className="p-1.5 text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-100 rounded-lg flex items-center justify-center transition shadow-3xs cursor-pointer"
                    title="Delete program permanently"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActivePage("python")}
                  className="text-teal hover:text-white font-bold text-xs bg-white hover:bg-slate-900 border border-slate-200 shadow-2xs hover:shadow-3xs px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
                >
                  Run →
                </button>
              </div>
            </div>
          ))}

          {/* 2. Pending items awaiting moderation reviews */}
          {userPending.filter((item, index, self) => self.findIndex(t => t.id === item.id) === index).map((up) => (
            <div key={up.id} className="bg-amber-50/40 border border-amber-200/70 p-4 rounded-xl flex items-center justify-between relative overflow-hidden shadow-xs">
              <div className="absolute top-0 left-0 w-1 h-full bg-amber-400"></div>
              <div className="space-y-1.5 pl-1.5 text-left min-w-0 flex-1 pr-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-sans font-bold text-xs text-slate-900 leading-none truncate">{up.title}</h4>
                  <span className="text-[8px] bg-amber-100 text-amber-800 py-0.5 px-1.5 rounded font-bold font-mono uppercase">
                    {up.type}
                  </span>
                  <span className="text-[8px] bg-amber-50 border border-amber-200 text-amber-700 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 leading-none select-none">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                    <span>Awaiting Approval</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal line-clamp-1 italic font-light font-sans">
                  {up.data.description || up.data.aimOfProject || up.data.excerpt || "Under moderation review..."}
                </p>
              </div>
              <span className="text-[9px] font-mono text-amber-800 bg-amber-100 px-2 py-1 rounded font-bold shrink-0 select-none">
                In Review
              </span>
            </div>
          ))}

          {/* 3. Published community submissions */}
          {userUploads.filter((item, index, self) => self.findIndex(t => t.id === item.id) === index).map((up) => (
            <div key={up.id} className="bg-slate-50 border border-slate-150 hover:border-slate-305 p-4 rounded-xl flex items-center justify-between shadow-xs transition hover:bg-white">
              <div className="space-y-1 text-left min-w-0 flex-1 pr-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-sans font-bold text-xs text-navy leading-none truncate">{up.title}</h4>
                  <span className="text-[8px] bg-teal/10 text-teal py-0.5 px-1.5 border border-teal/20 rounded font-bold font-mono uppercase">
                    {up.type}
                  </span>
                  <span className="text-[8px] bg-emerald-50 text-emerald-700 py-0.5 px-1.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 leading-none select-none">
                    <span>✓ Live & Published</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal line-clamp-1 font-sans">{up.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage(up.type === CONTENT_TYPES.TURTLE ? "turtle" : (up.type === CONTENT_TYPES.PROJECT ? "projects" : "python"))}
                className="text-teal hover:text-white cursor-pointer font-bold text-xs bg-white hover:bg-slate-900 border border-slate-200 shadow-2xs hover:shadow-3xs px-2.5 py-1.5 rounded-lg transition shrink-0 ml-2"
                id={`dash-run-upload-${up.id}`}
              >
                Test Run →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MODAL WORKSPACE EDITOR ELEMENT */}
      {editingCode && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="text-left">
                <h3 className="font-display font-extrabold text-sm text-navy flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-[#5F8F97]" />
                  <span>Modify Code Project - {editingCode.title}</span>
                </h3>
                <p className="text-[10px] text-slate-500">Edit fields and update on Supabase persistence server immediately.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCode(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-navy rounded-full transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveChanges} className="p-6 overflow-y-auto space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left col-span-2">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono">Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle((e.target as any).value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition"
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory((e.target as any).value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition"
                  >
                    {pythonCategories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono">Difficulty Range</label>
                  <select
                    value={editDifficulty}
                    onChange={(e) => setEditDifficulty((e.target as any).value as any)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition"
                  >
                    <option value="Beginner">Beginner Level</option>
                    <option value="Intermediate">Intermediate Level</option>
                    <option value="Advanced">Advanced Architecture</option>
                  </select>
                </div>

                <div className="space-y-1.5 text-left col-span-2 md:col-span-1">
                  <label className="font-bold text-slate-750 text-[9px] uppercase tracking-wider font-mono">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus((e.target as any).value as any)}
                    className="w-full bg-[#FCF8F2] border border-amber-250 rounded-lg p-2.5 font-bold text-amber-900 outline-none focus:border-[#5f8f97] transition-all"
                  >
                    <option value="draft">📁 Personal Draft (private)</option>
                    <option value="pending_review">🚀 Submit for Moderator Review</option>
                    {editingCode?.status === "published" && (
                      <option value="published">🎯 Keep Live & Published</option>
                    )}
                    {editingCode?.status === "rejected" && (
                      <option value="rejected">❌ Keep as Rejected</option>
                    )}
                  </select>
                </div>

                <div className="space-y-1.5 text-left col-span-2">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono">Short Description</label>
                  <textarea
                    rows={2}
                    required
                    value={editDesc}
                    onChange={(e) => setEditDesc((e.target as any).value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition"
                  />
                </div>

                <div className="space-y-1.5 text-left col-span-2">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono">Successful Execution Output Proof</label>
                  <textarea
                    rows={3}
                    value={editOutputProof}
                    onChange={(e) => setEditOutputProof((e.target as any).value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 font-medium text-slate-800 outline-none focus:border-[#5f8f97] transition font-mono text-[10.5px]"
                    placeholder="Process verification output log..."
                  />
                </div>

                <div className="space-y-1.5 text-left col-span-2">
                  <label className="font-bold text-slate-700 text-[9px] uppercase tracking-wider font-mono block">Source Script</label>
                  <textarea
                    rows={8}
                    required
                    value={editCodeStr}
                    onChange={(e) => setEditCodeStr((e.target as any).value)}
                    className="w-full bg-slate-900 text-teal border border-slate-850 rounded-xl p-3.5 font-mono text-[11px] leading-relaxed outline-none focus:border-[#5f8f97] transition select-text"
                    style={{ whiteSpace: "pre", wordBreak: "keep-all" }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCode(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#5F8F97] hover:bg-slate-900 text-white font-extrabold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-[#5F8F97]/10 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
