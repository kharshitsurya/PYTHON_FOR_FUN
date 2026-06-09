import React, { useState, useEffect, ChangeEvent } from "react";
import { BubbleMenu } from "@tiptap/react/menus";
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  Link2, 
  ExternalLink, 
  Trash2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface EditorBubbleMenuProps {
  editor: any;
}

export const EditorBubbleMenu: React.FC<EditorBubbleMenuProps> = ({ editor }) => {
  if (!editor) return null;

  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  return (
    <BubbleMenu
      {...({
        editor,
        pluginKey: "editorBubbleMenu",
        shouldShow: ({ editor, state }) => {
          return !state.selection.empty && !editor.isActive("link");
        },
        tippyOptions: { duration: 155 },
        className: "flex items-center gap-1.5 md:gap-0.5 bg-slate-900 border border-slate-800 rounded-2xl md:rounded-xl p-1.5 md:p-1 shadow-2xl select-none max-w-[calc(100vw-24px)] overflow-x-auto",
        id: "modular-text-bubble-menu"
      } as any)}
    >
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`p-2.5 md:p-1.5 px-3 md:px-2 rounded-xl md:rounded-lg text-white transition hover:bg-slate-800 shrink-0 ${
          editor.isActive("bold") ? "text-purple-400 bg-slate-800" : ""
        }`}
      >
        <Bold className="w-4 h-4 md:w-3 md:h-3 font-bold shrink-0" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`p-2.5 md:p-1.5 px-3 md:px-2 rounded-xl md:rounded-lg text-white transition hover:bg-slate-800 shrink-0 ${
          editor.isActive("italic") ? "text-purple-400 bg-slate-800" : ""
        }`}
      >
        <Italic className="w-4 h-4 md:w-3 md:h-3 shrink-0" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={`p-2.5 md:p-1.5 px-3 md:px-2 rounded-xl md:rounded-lg text-white transition hover:bg-slate-800 shrink-0 ${
          editor.isActive("underline") ? "text-purple-400 bg-slate-800" : ""
        }`}
      >
        <UnderlineIcon className="w-4 h-4 md:w-3 md:h-3 shrink-0" />
      </button>
      <div className="w-[1px] h-4 bg-slate-800 mx-1 shrink-0" />
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`p-2.5 md:p-1.5 px-3 md:px-2 text-xs md:text-[10px] rounded-xl md:rounded-lg text-white transition hover:bg-slate-800 font-mono shrink-0 ${
          editor.isActive("heading", { level: 2 }) ? "text-purple-400 bg-slate-800 font-bold" : ""
        }`}
      >
        H2
      </button>
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            const currentUrl = editor.getAttributes("link").href || "";
            setLinkUrl(currentUrl);
            setShowLinkInput(!showLinkInput);
          }}
          className={`p-2.5 md:p-1.5 px-3 md:px-2 rounded-xl md:rounded-lg text-white transition hover:bg-slate-800 shrink-0 ${
            editor.isActive("link") || showLinkInput ? "text-purple-400 bg-slate-800" : ""
          }`}
        >
          <Link2 className="w-4 h-4 md:w-3 md:h-3 shrink-0" />
        </button>

        <AnimatePresence>
          {showLinkInput && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 4, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1.5 z-50 flex flex-col gap-2 bg-slate-900 border border-slate-800 rounded-2xl md:rounded-xl p-3.5 md:p-3 shadow-xl w-64 max-w-[calc(100vw-32px)] select-none text-left"
            >
              <div className="text-xs md:text-[11px] font-semibold text-slate-300 block mb-0.5 animate-pulse">Edit Selection Link</div>
              <div className="flex gap-1.5 items-center">
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setLinkUrl((e.target as HTMLInputElement).value)}
                  placeholder="https://example.com"
                  autoFocus
                  className="flex-1 min-w-0 p-2.5 md:p-1.5 px-3 md:px-2 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-purple-500 rounded-xl md:rounded-lg text-sm md:text-xs text-white outline-none transition"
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
              <div className="flex items-center justify-between gap-1.5 mt-1 border-t border-slate-800 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetLink().run();
                    setLinkUrl("");
                    setShowLinkInput(false);
                  }}
                  className="p-1.5 md:p-1 px-3 md:px-2 text-xs md:text-[10px] text-red-400 hover:text-red-350 hover:bg-slate-800 rounded-lg md:rounded-md transition font-medium"
                >
                  Unlink
                </button>
                <div className="flex gap-1.5">
                  <button
                     type="button"
                     onClick={() => setShowLinkInput(false)}
                     className="p-1.5 md:p-1 px-3 md:px-2 text-xs md:text-[10px] text-slate-400 hover:text-slate-300 hover:bg-slate-800 rounded-lg md:rounded-md transition font-medium"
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
                    className="p-1.5 md:p-1 px-3 md:px-2 text-xs md:text-[10px] bg-purple-600 text-white hover:bg-purple-750 font-semibold rounded-lg md:rounded-md transition"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BubbleMenu>
  );
};

interface LinkBubbleMenuProps {
  editor: any;
}

export const LinkBubbleMenu: React.FC<LinkBubbleMenuProps> = ({ editor }) => {
  if (!editor) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [editUrl, setEditUrl] = useState("");

  const currentUrl = editor.getAttributes("link").href || "";

  useEffect(() => {
    if (editor.isActive("link")) {
      setEditUrl(currentUrl);
    } else {
      setIsEditing(false);
    }
  }, [currentUrl, editor.isActive("link")]);

  return (
    <BubbleMenu
      {...({
        editor,
        pluginKey: "linkBubbleMenu",
        shouldShow: ({ editor }) => {
          return editor.isActive("link");
        },
        tippyOptions: { 
          duration: 155,
          placement: "bottom-start",
        },
        className: "flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-2xl md:rounded-xl p-2 md:p-1.5 shadow-2xl select-none max-w-[calc(100vw-24px)] overflow-x-auto",
        id: "modular-link-bubble-menu"
      } as any)}
    >
      {!isEditing ? (
        <div className="flex items-center gap-2.5 md:gap-2 px-1 text-sm md:text-xs text-white whitespace-nowrap">
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 hover:underline max-w-[120px] sm:max-w-[170px] md:max-w-[260px] shrink-0 truncate flex items-center gap-1.5 font-medium transition"
          >
            {currentUrl}
            <ExternalLink className="w-4 h-4 md:w-3 md:h-3 inline shrink-0" />
          </a>
          <div className="w-[1px] h-4 bg-slate-800 shrink-0" />
          <button
            type="button"
            onClick={() => {
              setEditUrl(currentUrl);
              setIsEditing(true);
            }}
            className="p-2 md:p-1 px-3 md:px-2.5 rounded-xl md:rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer text-xs font-medium shrink-0"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().unsetLink().run();
            }}
            className="p-2 md:p-1 px-2.5 md:px-1.5 text-red-400 hover:text-red-350 hover:bg-red-950/40 rounded-xl md:rounded-md transition cursor-pointer shrink-0"
            title="Remove Link"
          >
            <Trash2 className="w-4.5 h-4.5 md:w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editUrl.trim()) {
              editor.chain().focus().setLink({ href: editUrl.trim() }).run();
            } else {
              editor.chain().focus().unsetLink().run();
            }
            setIsEditing(false);
          }}
          className="flex items-center gap-2 p-0.5 text-white w-full max-w-full"
        >
          <input
            type="text"
            value={editUrl}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEditUrl((e.target as HTMLInputElement).value)}
            placeholder="https://example.com"
            autoFocus
            className="bg-slate-950 border border-slate-800 text-white rounded-xl md:rounded-lg px-3 md:px-2.5 py-2 md:py-1.5 text-sm md:text-xs outline-none focus:border-purple-500 w-full min-w-[110px] md:w-56 transition"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsEditing(false);
              }
            }}
          />
          <button
            type="submit"
            className="p-2 md:p-1.5 px-3 md:px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl md:rounded-lg transition cursor-pointer shrink-0"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="p-2 md:p-1.5 px-3 md:px-3 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs rounded-xl md:rounded-lg transition cursor-pointer shrink-0"
          >
            Cancel
          </button>
        </form>
      )}
    </BubbleMenu>
  );
};
