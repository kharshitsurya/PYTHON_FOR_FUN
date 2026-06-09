import React, { useState, ChangeEvent } from "react";
import { 
  FolderOpen, 
  Plus, 
  Undo2, 
  Redo2, 
  Quote, 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  Palette, 
  List, 
  ListOrdered, 
  CheckSquare, 
  Link2, 
  Eraser, 
  Strikethrough,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface EditorToolbarProps {
  editor: any;
  onClearDraft?: () => void;
  draftSavedAt?: string | null;
  editorAutoSaveStatus?: "saved" | "saving" | "unsaved";
  drafts: any[];
  onSaveDraft: () => void;
  onRestoreDraft: (draft: any) => void;
  onDeleteDraft: (id: string, e: React.MouseEvent) => void;
  showDraftsMenu: boolean;
  setShowDraftsMenu: (open: boolean) => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  editor,
  onClearDraft,
  draftSavedAt,
  editorAutoSaveStatus = "saved",
  drafts,
  onSaveDraft,
  onRestoreDraft,
  onDeleteDraft,
  showDraftsMenu,
  setShowDraftsMenu
}) => {
  if (!editor) return null;

  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  return (
    <div id="premium-notion-toolbar" className="sticky top-0 z-40 flex flex-wrap gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-t-xl p-2 items-center select-none shadow-xs divide-x divide-slate-100">
      
      {/* Drafts Manager Dropdown Panel */}
      <div className="relative shrink-0 pr-2 pl-1 flex items-center">
        <button
          type="button"
          onClick={() => setShowDraftsMenu(!showDraftsMenu)}
          title="Backup and Load Drafts"
          className="flex items-center gap-1.5 p-1 px-2.5 h-8 hover:bg-purple-50 text-slate-600 hover:text-purple-600 border border-slate-100 hover:border-purple-100 rounded-md transition cursor-pointer text-xs font-semibold"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Drafts</span>
          {drafts.length > 0 && (
            <span className="flex h-4 min-w-4 text-[9px] font-bold text-white bg-purple-600 rounded-full px-1 items-center justify-center animate-pulse">
              {drafts.length}
            </span>
          )}
        </button>

        <AnimatePresence>
          {showDraftsMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 4, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-full mt-2 z-50 flex flex-col bg-white border border-slate-200 rounded-xl p-3 shadow-xl w-72 text-left select-none outline-none font-sans text-xs"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-2">
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase font-mono">
                  Personal Drafts Hub
                </span>
                <button
                  type="button"
                  onClick={onSaveDraft}
                  className="flex items-center gap-1 text-[9.5px] font-bold text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100/80 px-2 py-1 rounded-md transition"
                >
                  <Plus className="w-2.5 h-2.5" /> Save New
                </button>
              </div>

              {drafts.length === 0 ? (
                <div className="py-6 px-4 text-center text-[10.5px] text-slate-400 font-light flex flex-col items-center gap-1.5">
                  📁 <span>No saved drafts found.</span>
                  <span className="text-[9px] text-slate-400 leading-normal">
                    Click "Save New" to backup your content state.
                  </span>
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                  {drafts.map((draft) => (
                    <div
                      key={draft.id}
                      className="p-2 border border-slate-100 rounded-lg hover:border-purple-200 hover:bg-slate-50/50 transition flex flex-col gap-1.5 text-slate-700"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => onRestoreDraft(draft)}
                          className="flex-1 text-left font-semibold text-[11px] text-slate-800 hover:text-purple-600 truncate transition mr-1"
                        >
                          {draft.title || "(Untitled Draft)"}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => onDeleteDraft(draft.id, e)}
                          className="text-slate-400 hover:text-red-500 shrink-0 p-0.5 rounded transition"
                          title="Delete Draft Permanent"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                        <span>{draft.savedAt}</span>
                        <span>{draft.wordCount || 0} words</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Undo/Redo */}
      <div className="flex items-center gap-0.5 pr-2 pl-1 shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
          className="p-1.5 hover:bg-slate-50 border border-transparent hover:border-slate-100 disabled:opacity-30 rounded-md text-slate-600 hover:text-purple-600 transition cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo (Ctrl+Y)"
          className="p-1.5 hover:bg-slate-50 border border-transparent hover:border-slate-100 disabled:opacity-30 rounded-md text-slate-600 hover:text-purple-600 transition cursor-pointer"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Typography blocks */}
      <div className="flex items-center gap-1 px-2 shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="Large Heading (Ctrl+Alt+1)"
          className={`p-1 px-2 rounded-md font-bold font-mono text-[10.5px] border transition cursor-pointer ${
            editor.isActive("heading", { level: 1 })
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Sub Heading (Ctrl+Alt+2)"
          className={`p-1 px-2 rounded-md font-bold font-mono text-[10.5px] border transition cursor-pointer ${
            editor.isActive("heading", { level: 2 })
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Highlight Quote (Ctrl+Shift+B)"
          className={`p-1 px-2 rounded-md text-[10.5px] border transition cursor-pointer flex items-center gap-0.5 ${
            editor.isActive("blockquote")
              ? "bg-purple-50 text-purple-700 border-purple-200 font-bold"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          <Quote className="w-3 h-3 text-slate-500" /> Blockquote
        </button>
      </div>

      {/* Basic formatting styles */}
      <div className="flex items-center gap-0.5 px-2 shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold (Ctrl+B)"
          className={`p-1.5 px-2 rounded-md border transition cursor-pointer ${
            editor.isActive("bold")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-800 border-transparent hover:border-slate-100"
          }`}
        >
          <Bold className="w-3.5 h-3.5 font-bold" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (Ctrl+I)"
          className={`p-1.5 px-2 rounded-md border transition cursor-pointer ${
            editor.isActive("italic")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-800 border-transparent hover:border-slate-100"
          }`}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline (Ctrl+U)"
          className={`p-1.5 px-2 rounded-md border transition cursor-pointer ${
            editor.isActive("underline")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-800 border-transparent hover:border-slate-100"
          }`}
        >
          <UnderlineIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
          className={`p-1.5 px-2 rounded-md border transition cursor-pointer ${
            editor.isActive("strike")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-800 border-transparent hover:border-slate-100"
          }`}
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Colors and highlights */}
      <div className="flex items-center gap-1.5 px-2 shrink-0">
        <Palette className="w-3.5 h-3.5 text-slate-400" />
        
        {/* Highlight dropdown */}
        <select
          onChange={(e: ChangeEvent<HTMLSelectElement>) => {
            const target = e.target as HTMLSelectElement;
            const val = target.value;
            if (val === "transparent") {
              editor.chain().focus().unsetHighlight().run();
            } else {
              editor.chain().focus().toggleHighlight({ color: val }).run();
            }
            target.value = "transparent"; // Reset selection UI
          }}
          title="Highlight Background Presets"
          className="bg-transparent border border-slate-100 hover:border-purple-200 text-[10px] text-slate-600 font-medium outline-none cursor-pointer p-0.5 rounded transition"
        >
          <option value="transparent">▩ Inline Highlight</option>
          <option value="#fef08a">▩ Pastel Yellow</option>
          <option value="#bbf7d0">▩ Mint Green</option>
          <option value="#bfdbfe">▩ Soft Blue</option>
          <option value="#ffd6e8">▩ Pink Rose</option>
          <option value="#fcd34d">▩ Golden Orange</option>
        </select>
      </div>

      {/* List triggers */}
      <div className="flex items-center gap-0.5 px-2 shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bulleted List"
          className={`p-1.5 rounded-md border transition cursor-pointer ${
            editor.isActive("bulletList")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
          className={`p-1.5 rounded-md border transition cursor-pointer ${
            editor.isActive("orderedList")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          title="Action Checklist"
          className={`p-1.5 rounded-md border transition cursor-pointer ${
            editor.isActive("taskList")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Elements Insertion (Divider, Link, Code Block, Image Link) */}
      <div className="flex items-center gap-1 px-2.5 shrink-0 ml-auto justify-end">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          title="Technical Code Block"
          className={`p-1 px-2 rounded-md font-mono text-[10.5px] border transition cursor-pointer flex items-center gap-0.5 ${
            editor.isActive("codeBlock")
              ? "bg-purple-50 text-purple-700 border-purple-200 font-bold"
              : "hover:bg-slate-50 text-slate-700 border-slate-100 hover:border-slate-150"
          }`}
        >
          &lt;/&gt; Code
        </button>
        
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Page Break Separator"
          className="p-1 px-[7px] hover:bg-slate-50 rounded-md text-slate-700 font-bold text-[10.5px] border border-slate-100 transition cursor-pointer"
        >
          ― Line
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const currentUrl = editor.getAttributes("link").href || "";
              setLinkUrl(currentUrl);
              setShowLinkInput(!showLinkInput);
            }}
            title="Hyperlink Text"
            className={`p-1.5 rounded-md border transition cursor-pointer relative ${
              editor.isActive("link") || showLinkInput
                ? "bg-purple-150 text-purple-700 border-purple-300"
                : "hover:bg-slate-50 text-slate-700 border-transparent hover:border-slate-100"
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>

          <AnimatePresence>
            {showLinkInput && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 4, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-1.5 z-50 flex flex-col gap-1.5 bg-white border border-slate-200 rounded-xl p-3 shadow-xl w-60 select-none text-left"
              >
                <div className="text-[11px] font-semibold text-slate-650 block mb-0.5">Edit Page Link</div>
                <div className="flex gap-1.5 items-center">
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setLinkUrl((e.target as HTMLInputElement).value)}
                    placeholder="https://example.com"
                    autoFocus
                    className="flex-1 min-w-0 p-1.5 px-2 bg-slate-50 border border-slate-200 hover:border-slate-350 focus:border-purple-500 rounded-lg text-xs text-slate-800 outline-none transition"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (linkUrl.trim()) {
                          editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
                        } else {
                          editor.chain().focus().unsetLink().run();
                        }
                        setShowLinkInput(false);
                      } else if (e.key === "Escape") {
                        setShowLinkInput(false);
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-between gap-1.5 mt-1 border-t border-slate-150 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().unsetLink().run();
                      setLinkUrl("");
                      setShowLinkInput(false);
                    }}
                    className="p-1 px-2 text-[10px] text-red-500 hover:bg-red-50 rounded-md transition"
                  >
                    Unlink
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setShowLinkInput(false)}
                      className="p-1 px-2 text-[10px] text-slate-500 hover:bg-slate-50 rounded-md transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (linkUrl.trim()) {
                          editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
                        } else {
                          editor.chain().focus().unsetLink().run();
                        }
                        setShowLinkInput(false);
                      }}
                      className="p-1 px-2 text-[10px] bg-purple-600 text-white hover:bg-purple-700 font-semibold rounded-md transition"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          title="Reset Block Format & Styles"
          className="p-1.5 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-md text-red-500 hover:text-red-700 transition cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
