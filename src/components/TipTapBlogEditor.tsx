import React, { useState, useEffect, useRef } from "react";
import { useEditor, EditorContent, NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { NodeSelection, TextSelection } from "prosemirror-state";
import { 
  Plus, 
  ChevronRight, 
  HelpCircle, 
  Sparkles, 
  Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Import modular systems
import { EditorToolbar } from "./editor/EditorToolbar";
import { EditorBubbleMenu, LinkBubbleMenu } from "./editor/EditorBubbleMenus";
import { SlashMenu, SLASH_COMMANDS } from "./editor/SlashMenu";

// Export content block renderers directly for compatibility
export { CodeBlockRenderer, ImageRenderer } from "./renderers/ContentRenderers";

// --- CUSTOM RESIZABLE IMAGE COMPONENT WITH CORNER HANDLES ---
const ResizableImageComponent = ({ node, updateAttributes, selected, editor, getPos }: any) => {
  const { src, alt, width, caption } = node.attrs;
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isResizing, setIsResizing] = useState(false);

  const selectNode = (e: React.MouseEvent | React.TouchEvent) => {
    if (isResizing) return;
    if (typeof getPos === "function") {
      const pos = getPos();
      const { state, view } = editor;
      try {
        const selection = NodeSelection.create(state.doc, pos);
        view.dispatch(state.tr.setSelection(selection));
      } catch (err) {
        console.error("Failed to select image node:", err);
      }
    }
  };

  const handleResizeStart = (
    corner: "tl" | "tr" | "bl" | "br",
    e: React.MouseEvent | React.TouchEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);

    const startX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const startWidth = imageRef.current ? imageRef.current.clientWidth : 300;
    
    // tl, bl (left side dragging) -> multiplierX = -1 (dragging left grows width)
    // tr, br (right side dragging) -> multiplierX = 1 (dragging right grows width)
    const multiplierX = (corner === "tr" || corner === "br") ? 1 : -1;

    const handleMouseMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const diffX = currentX - startX;
      
      // Scale proportionally relative to center
      let newWidth = startWidth + (diffX * multiplierX) * 2;
      const parentWidth = containerRef.current?.parentElement?.clientWidth || 800;
      
      if (newWidth < 120) newWidth = 120;
      if (newWidth > parentWidth) newWidth = parentWidth;
      
      updateAttributes({ width: `${Math.round(newWidth)}px` });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleMouseMove);
      window.removeEventListener("touchend", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: false });
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleMouseMove, { passive: false });
    window.addEventListener("touchend", handleMouseUp);
  };

  return (
    <NodeViewWrapper className="image-node-view-wrapper flex flex-col items-center select-none my-6 w-full">
      <div 
        ref={containerRef}
        className="relative max-w-full group overflow-visible"
        onClick={selectNode}
        onTouchEnd={selectNode}
        style={{ width: width || 'auto', maxWidth: '100%' }}
      >
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          style={{ width: width || '100%', maxWidth: '100%', height: 'auto' }}
          className={`rounded-xl shadow-lg border-2 transition-all mx-auto select-none ${
            selected 
              ? "border-purple-600 ring-4 ring-purple-100 shadow-2.5xl scale-[1.002]" 
              : "border-transparent group-hover:border-purple-200/50 group-hover:shadow-md cursor-pointer"
          }`}
        />

        {selected && (
          <>
            {/* Top-Left Corner Handle */}
            <div
              className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-purple-600 border-2 border-white rounded-full cursor-nwse-resize shadow-lg z-30 hover:scale-125 hover:bg-purple-700 transition"
              onMouseDown={(e) => handleResizeStart("tl", e)}
              onTouchStart={(e) => handleResizeStart("tl", e)}
            />
            {/* Top-Right Corner Handle */}
            <div
              className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-purple-600 border-2 border-white rounded-full cursor-nesw-resize shadow-lg z-30 hover:scale-125 hover:bg-purple-700 transition"
              onMouseDown={(e) => handleResizeStart("tr", e)}
              onTouchStart={(e) => handleResizeStart("tr", e)}
            />
            {/* Bottom-Left Corner Handle */}
            <div
              className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-purple-600 border-2 border-white rounded-full cursor-nesw-resize shadow-lg z-30 hover:scale-125 hover:bg-purple-700 transition"
              onMouseDown={(e) => handleResizeStart("bl", e)}
              onTouchStart={(e) => handleResizeStart("bl", e)}
            />
            {/* Bottom-Right Corner Handle */}
            <div
              className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-purple-600 border-2 border-white rounded-full cursor-nwse-resize shadow-lg z-30 hover:scale-125 hover:bg-purple-700 transition"
              onMouseDown={(e) => handleResizeStart("br", e)}
              onTouchStart={(e) => handleResizeStart("br", e)}
            />
            
            {/* Active Resizing Overlay Resolution Tag */}
            {isResizing && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[10px] font-mono px-2.5 py-1 rounded-md z-30 shadow-xl pointer-events-none select-none tracking-tight">
                {width || `${imageRef.current?.clientWidth || 0}px`}
              </div>
            )}
          </>
        )}
      </div>

      {/* Dynamic Editable Caption Section */}
      <div className="mt-2.5 w-full max-w-md px-4 text-center select-text">
        <input
          type="text"
          value={caption || ""}
          onChange={(e) => {
            updateAttributes({ caption: e.target.value });
          }}
          placeholder="✍️ Add an elegant caption for this visual..."
          className="w-full text-center text-xs font-sans italic text-slate-500 bg-transparent hover:bg-slate-50/50 focus:bg-slate-50 border-b border-transparent focus:border-purple-300 outline-none py-1.5 px-3 rounded-lg transition-all"
          onKeyDown={(e) => {
            e.stopPropagation(); // Stops the editor from stealing typings!
          }}
        />
      </div>
    </NodeViewWrapper>
  );
};

// Resizable Image extension definition extending the base Image extension
const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: "100%",
        renderHTML: (attributes) => {
          return {
            width: attributes.width,
            style: `width: ${attributes.width}; max-width: 100%; height: auto;`,
          };
        },
        parseHTML: (element) => element.getAttribute("width") || "100%",
      },
      caption: {
        default: "",
        renderHTML: (attributes) => {
          return {
            caption: attributes.caption,
          };
        },
        parseHTML: (element) => element.getAttribute("caption") || "",
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});

// COMPREHENSIVE TIPTAP BLOG EDITOR WORKSPACE
interface TipTapBlogEditorProps {
  initialContent: string;
  onUpdateContent: (htmlOrJson: string, textOnly: string) => void;
  draftSavedAt?: string | null;
  editorAutoSaveStatus?: "saved" | "saving" | "unsaved";
  onClearDraft?: () => void;
}

export const TipTapBlogEditor: React.FC<TipTapBlogEditorProps> = ({
  initialContent,
  onUpdateContent,
  draftSavedAt,
  editorAutoSaveStatus = "saved",
  onClearDraft
}) => {
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashMenuQuery, setSlashMenuQuery] = useState("");
  const [slashMenuIndex, setSlashMenuIndex] = useState(0);

  // Dynamic Table of Contents headings list state
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number; pos: number }[]>([]);

  // Multiple Drafts state managers
  const [drafts, setDrafts] = useState<any[]>([]);
  const [showDraftsMenu, setShowDraftsMenu] = useState(false);

  const slashMenuOpenRef = useRef(slashMenuOpen);
  const slashMenuQueryRef = useRef(slashMenuQuery);
  const slashMenuIndexRef = useRef(slashMenuIndex);
  const lastReportedContentRef = useRef<string>("");

  useEffect(() => { slashMenuOpenRef.current = slashMenuOpen; }, [slashMenuOpen]);
  useEffect(() => { slashMenuQueryRef.current = slashMenuQuery; }, [slashMenuQuery]);
  useEffect(() => { slashMenuIndexRef.current = slashMenuIndex; }, [slashMenuIndex]);

  // Load draft entries backup list from local storage on bootstrap
  useEffect(() => {
    const loaded = localStorage.getItem("premium_editor_multiple_drafts");
    if (loaded) {
      try {
        setDrafts(JSON.parse(loaded));
      } catch (err) {
        console.error("Failed to parse multiple drafts list from storage:", err);
      }
    }
  }, []);

  const filteredCommands = SLASH_COMMANDS.filter(
    (c) =>
      c.label.toLowerCase().includes(slashMenuQuery) ||
      c.desc.toLowerCase().includes(slashMenuQuery) ||
      c.id.toLowerCase().includes(slashMenuQuery)
  );
  const filteredCommandsRef = useRef(filteredCommands);
  useEffect(() => { filteredCommandsRef.current = filteredCommands; }, [filteredCommands]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Start writing your story, tutorial, or deep dive article. Type '/' to trigger block shortcuts..."
      }),
      Underline,
      Highlight.configure({ multicolor: true }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          class: "text-blue-500 hover:text-blue-700 underline font-medium cursor-pointer transition duration-150",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ResizableImage.configure({ allowBase64: true }),
      TaskList,
      TaskItem.configure({ nested: true })
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "word-document-editor w-full min-h-[350px] bg-white border border-slate-200 border-t-0 rounded-b-xl p-8 font-sans text-[14px] outline-none focus:outline-none focus:border-purple-300 text-slate-800 leading-relaxed font-light transition select-text focus:ring-1 focus:ring-purple-100 overflow-y-auto ProseMirror text-left",
        id: "rich-narrative-editor"
      },
      handleDrop: (view, event, slice, moved) => {
        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
          const file = event.dataTransfer.files[0];
          if (file.type.startsWith("image/")) {
            event.preventDefault();
            const reader = new FileReader();
            reader.onload = (readerEvent) => {
              if (readerEvent.target?.result && typeof readerEvent.target.result === "string") {
                const { schema } = view.state;
                const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
                if (coordinates) {
                  const node = schema.nodes.image.create({ src: readerEvent.target.result });
                  const transaction = view.state.tr.insert(coordinates.pos, node);
                  view.dispatch(transaction);
                }
              }
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      },
      handlePaste: (view, event) => {
        const items = (event.clipboardData || (event as any).originalEvent?.clipboardData)?.items;
        if (items) {
          for (const item of items) {
            if (item.type.startsWith("image/")) {
              event.preventDefault();
              const file = item.getAsFile();
              if (file) {
                const reader = new FileReader();
                reader.onload = (readerEvent) => {
                  if (readerEvent.target?.result && typeof readerEvent.target.result === "string") {
                    const { schema } = view.state;
                    const node = schema.nodes.image.create({ src: readerEvent.target.result });
                    const transaction = view.state.tr.replaceSelectionWith(node);
                    view.dispatch(transaction);
                  }
                };
                reader.readAsDataURL(file);
              }
              return true;
            }
          }
        }
        return false;
      },
      handleClick: (view, pos, event) => {
        const target = event.target as HTMLElement;
        const anchor = target.closest("a");
        if (anchor) {
          event.preventDefault();
          const { state } = view;
          const linkMarkType = state.schema.marks.link;
          if (linkMarkType) {
            const $pos = state.doc.resolve(pos);
            let linkMark = $pos.marks().find(m => m.type === linkMarkType);
            
            // If pos doesn't have the mark directly (clicked near boundary), check pos - 1
            if (!linkMark && pos > 0) {
              const $prevPos = state.doc.resolve(pos - 1);
              linkMark = $prevPos.marks().find(m => m.type === linkMarkType);
            }
            
            if (linkMark) {
              const minPos = $pos.start();
              const maxPos = $pos.end();
              
              let leftBound = pos;
              while (leftBound > minPos) {
                const resolved = state.doc.resolve(leftBound - 1);
                const hasSameLink = resolved.marks().some(
                  m => m.type === linkMarkType && m.attrs.href === linkMark.attrs.href
                );
                if (!hasSameLink) break;
                leftBound--;
              }
              
              let rightBound = pos;
              while (rightBound < maxPos) {
                const resolved = state.doc.resolve(rightBound);
                const hasSameLink = resolved.marks().some(
                  m => m.type === linkMarkType && m.attrs.href === linkMark.attrs.href
                );
                if (!hasSameLink) break;
                rightBound++;
              }
              
              if (leftBound < rightBound) {
                const selection = TextSelection.create(state.doc, leftBound, rightBound);
                const transaction = state.tr.setSelection(selection);
                view.dispatch(transaction);
                
                // Keep the editor focused so the BubbleMenu displays smoothly
                setTimeout(() => {
                  view.focus();
                }, 10);
                
                return true;
              }
            }
          }
          return false;
        }
        return false;
      },
      handleClickOn: (view, pos, node, nodePos, event, direct) => {
        if (node.type.name === "image") {
          const { state, dispatch } = view;
          const selection = NodeSelection.create(state.doc, nodePos);
          dispatch(state.tr.setSelection(selection));
          return true;
        }
        return false;
      },
      handleKeyDown: (view, event) => {
        const key = event.key;

        if (slashMenuOpenRef.current && filteredCommandsRef.current.length > 0) {
          if (key === "ArrowDown") {
            event.preventDefault();
            setSlashMenuIndex((prev) => (prev + 1) % filteredCommandsRef.current.length);
            return true;
          }
          if (key === "ArrowUp") {
            event.preventDefault();
            setSlashMenuIndex((prev) => (prev - 1 + filteredCommandsRef.current.length) % filteredCommandsRef.current.length);
            return true;
          }
          if (key === "Enter") {
            event.preventDefault();
            applySlashCommandAtIndex(slashMenuIndexRef.current);
            return true;
          }
          if (key === "Escape") {
            event.preventDefault();
            setSlashMenuOpen(false);
            return true;
          }
        }

        if (key === "/") {
          setSlashMenuOpen(true);
          setSlashMenuQuery("");
          setSlashMenuIndex(0);
        } else if (key === " " || key === "Escape" || key === "Enter") {
          setTimeout(() => setSlashMenuOpen(false), 150);
        } else if (key === "Backspace" && slashMenuOpenRef.current) {
          setTimeout(() => {
            const state = view.state;
            const { $from } = state.selection;
            const text = $from.parent.textContent;
            const lastSlashIdx = text.lastIndexOf("/");
            if (lastSlashIdx === -1) {
              setSlashMenuOpen(false);
            } else {
              const q = text.slice(lastSlashIdx + 1);
              setSlashMenuQuery(q.toLowerCase());
            }
          }, 10);
        } else if (slashMenuOpenRef.current) {
          setTimeout(() => {
            const state = view.state;
            const { $from } = state.selection;
            const text = $from.parent.textContent;
            const lastSlashIdx = text.lastIndexOf("/");
            if (lastSlashIdx !== -1) {
              const q = text.slice(lastSlashIdx + 1);
              setSlashMenuQuery(q.toLowerCase());
            }
          }, 10);
        }
        return false;
      }
    },
    onUpdate: ({ editor }) => {
      const currentJSON = JSON.stringify(editor.getJSON());
      lastReportedContentRef.current = currentJSON;
      onUpdateContent(currentJSON, editor.getText() || "");
    }
  });

  // Apply slash insertion helper
  const applySlashCommandAtIndex = (index: number) => {
    const cmd = filteredCommandsRef.current[index];
    if (!cmd || !editor) return;
    setSlashMenuOpen(false);

    // Filter characters
    const state = editor.state;
    const { $from } = state.selection;
    const text = $from.parent.textContent;
    const lastSlashIdx = text.lastIndexOf("/");
    if (lastSlashIdx !== -1) {
      const blockStart = $from.start();
      const deleteStart = blockStart + lastSlashIdx;
      const deleteEnd = state.selection.to;
      editor.chain().focus().deleteRange({ from: deleteStart, to: deleteEnd }).run();
    }

    if (cmd.id === "h2") {
      editor.chain().focus().toggleHeading({ level: 1 }).run();
    } else if (cmd.id === "h3") {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    } else if (cmd.id === "blockquote") {
      editor.chain().focus().toggleBlockquote().run();
    } else if (cmd.id === "unorderedList") {
      editor.chain().focus().toggleBulletList().run();
    } else if (cmd.id === "orderedList") {
      editor.chain().focus().toggleOrderedList().run();
    } else if (cmd.id === "todo") {
      editor.chain().focus().toggleTaskList().run();
    } else if (cmd.id === "codeblock") {
      editor.chain().focus().toggleCodeBlock().run();
    } else if (cmd.id === "divider") {
      editor.chain().focus().setHorizontalRule().run();
    } else if (cmd.id === "img") {
      const imgUrl = prompt("Enter Image URL or drag/paste any image screenshot directly inside:");
      if (imgUrl) {
        editor.chain().focus().setImage({ src: imgUrl, alt: "Inline block visual" }).run();
      }
    }
  };

  // Safe restoration/updates on load
  useEffect(() => {
    if (editor) {
      if (!initialContent) {
        if (editor.getText().trim() !== "") {
          editor.commands.setContent("<p></p>");
          lastReportedContentRef.current = "";
        }
      } else if (initialContent !== lastReportedContentRef.current) {
        const currentJSONString = JSON.stringify(editor.getJSON());
        if (currentJSONString !== initialContent) {
          try {
            if (initialContent.trim().startsWith("{")) {
              editor.commands.setContent(JSON.parse(initialContent));
            } else {
              editor.commands.setContent(initialContent); // backward HTML compat
            }
          } catch (e) {
            editor.commands.setContent(initialContent);
          }
        }
        lastReportedContentRef.current = initialContent;
      }
    }
  }, [initialContent, editor]);

  // Handle local Clear Draft clicks directly
  const handleToolbarClearDraft = () => {
    if (editor) {
      editor.commands.setContent("<p></p>");
    }
    if (onClearDraft) {
      onClearDraft();
    }
  };

  // Dynamic Table of Contents headings-extraction effect
  useEffect(() => {
    if (!editor) return;

    const updateHeadingsList = () => {
      const list: { id: string; text: string; level: number; pos: number }[] = [];
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "heading") {
          const level = node.attrs.level;
          if (level >= 1 && level <= 3) {
            list.push({
              id: `heading-${pos}`,
              text: node.textContent || "Untitled Block",
              level,
              pos
            });
          }
        }
      });
      
      // Prevent infinite rendering by checking if headings list is actually different
      setHeadings((prev) => {
        if (prev.length !== list.length) return list;
        const hasChanges = prev.some((h, i) => h.text !== list[i].text || h.level !== list[i].level || h.pos !== list[i].pos);
        return hasChanges ? list : prev;
      });
    };

    // Run initially and set document observers
    updateHeadingsList();
    editor.on("update", updateHeadingsList);

    return () => {
      editor.off("update", updateHeadingsList);
    };
  }, [editor]);

  const handleSaveAsDraft = () => {
    if (!editor) return;

    let currentTitle = "";
    // Find in the main web workspace form
    const titleInput = document.getElementById("creator-workspace-form")?.querySelector('input[type="text"]') as HTMLInputElement
      || document.querySelector('input[placeholder*="title" i]') as HTMLInputElement;
    if (titleInput && titleInput.value) {
      currentTitle = titleInput.value.trim();
    }

    if (!currentTitle) {
      editor.state.doc.descendants((node) => {
        if (!currentTitle && node.type.name === "heading") {
          currentTitle = node.textContent;
        }
      });
    }

    if (!currentTitle) {
      currentTitle = "Untitled Story Narrative";
    }

    const plainText = editor.getText() || "";
    const count = plainText.trim().split(/\s+/).filter((w) => w.length > 0).length;
    const contentJSON = JSON.stringify(editor.getJSON());

    const newDraft = {
      id: `draft-${Date.now()}`,
      title: currentTitle,
      content: contentJSON,
      savedAt: new Date().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      wordCount: count
    };

    const updated = [newDraft, ...drafts];
    setDrafts(updated);
    localStorage.setItem("premium_editor_multiple_drafts", JSON.stringify(updated));
  };

  const handleRestoreDraft = (draft: any) => {
    if (!editor) return;
    try {
      if (draft.content.trim().startsWith("{")) {
        editor.commands.setContent(JSON.parse(draft.content));
      } else {
        editor.commands.setContent(draft.content);
      }

      const titleInput = document.getElementById("creator-workspace-form")?.querySelector('input[type="text"]') as HTMLInputElement
        || document.querySelector('input[placeholder*="title" i]') as HTMLInputElement;
      if (titleInput && draft.title && draft.title !== "Untitled Story Narrative") {
        titleInput.value = draft.title;
        const e = new Event("input", { bubbles: true });
        titleInput.dispatchEvent(e);
      }
    } catch (err) {
      editor.commands.setContent(draft.content);
    }
    setShowDraftsMenu(false);
  };

  const handleDeleteDraft = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = drafts.filter((d) => d.id !== id);
    setDrafts(updated);
    localStorage.setItem("premium_editor_multiple_drafts", JSON.stringify(updated));
  };

  const scrollToHeading = (pos: number) => {
    if (!editor) return;
    const { state, view } = editor;
    const transaction = state.tr.setSelection(TextSelection.create(state.doc, pos));
    view.dispatch(transaction);
    view.focus();

    setTimeout(() => {
      const nodeDOM = view.nodeDOM(pos) as HTMLElement;
      if (nodeDOM) {
        nodeDOM.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 55);
  };

  return (
    <div className="relative font-sans text-left">
      <style>{`
        /* TipTap Specific Styling matches modern Medium + Notion */
        .tiptap-editor-container a,
        .ProseMirror a {
          position: relative;
          padding: 8px 6px !important;
          margin: -8px -6px !important;
          display: inline !important;
          box-decoration-break: clone !important;
          -webkit-box-decoration-break: clone !important;
          background-clip: padding-box !important;
        }
        .ProseMirror {
          min-height: 350px;
          outline: none !important;
        }
        .ProseMirror:focus {
          outline: none !important;
        }
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #94a3b8;
          pointer-events: none;
          height: 0;
        }
        .ProseMirror h1 {
          font-size: 1.45rem;
          font-weight: 700;
          color: #0f172a;
          margin-top: 1.75rem;
          margin-bottom: 0.75rem;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 0.25rem;
          letter-spacing: -0.02em;
        }
        .ProseMirror h2 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1e293b;
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
        }
        .ProseMirror blockquote {
          border-left: 4px solid #a855f7;
          background-color: #faf5ff;
          padding: 1rem 1.25rem;
          border-radius: 0 0.75rem 0.75rem 0;
          font-style: italic;
          color: #581c87;
          margin: 1.5rem 0;
        }
        .ProseMirror pre {
          background-color: #0f172a;
          color: #f1f5f9;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          font-size: 12.5px;
          padding: 1.25rem;
          border-radius: 0.75rem;
          overflow-x: auto;
          margin: 1.5rem 0;
          border: 1px solid #334155;
        }
        .ProseMirror code {
          background-color: #f1f5f9;
          color: #db2777;
          padding: 0.15rem 0.35rem;
          border-radius: 0.25rem;
          font-size: 0.9em;
        }
        .ProseMirror pre code {
          background-color: transparent;
          color: inherit;
          padding: 0;
          font-size: inherit;
        }
        .ProseMirror p {
          margin-bottom: 1rem;
          color: #334155;
          line-height: 1.7;
          font-size: 13.5px;
        }
        .ProseMirror ul:not([data-type="taskList"]) {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .ProseMirror li {
          margin-bottom: 0.4rem;
        }
        .ProseMirror img {
          max-width: 100%;
          height: auto;
          border-radius: 0.75rem;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
          margin: 1.5rem auto;
          max-height: 380px;
          object-fit: contain;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          border: 3px solid transparent;
        }
        .ProseMirror img:hover {
          border-color: rgba(139, 92, 246, 0.2);
          box-shadow: 0 10px 15px -3px rgba(139, 92, 246, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
        }
        /* ProseMirror Selection State classes targeting images */
        .ProseMirror img.ProseMirror-selectednode,
        .ProseMirror-selectednode img {
          outline: none !important;
          border-color: #8b5cf6 !important; /* purple-600 border */
          box-shadow: 0 0 0 5px rgba(139, 92, 246, 0.3), 0 12px 24px -8px rgba(139, 92, 246, 0.45) !important;
          transform: scale(1.008);
        }
        
        /* TaskList classes in editor Prosemirror */
        .ProseMirror ul[data-type="taskList"] {
          list-style: none;
          padding-left: 0.25rem;
          margin-bottom: 1rem;
        }
        .ProseMirror li[data-type="taskItem"] {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
        }
        .ProseMirror li[data-type="taskItem"] > label {
          user-select: none;
          margin-top: 0.25rem;
          cursor: pointer;
        }
        .ProseMirror li[data-type="taskItem"] > div {
          flex: 1;
        }
        .ProseMirror li[data-type="taskItem"][data-checked="true"] > div {
          text-decoration: line-through;
          color: #94a3b8;
        }
      `}</style>

      {/* Editor Toolbars */}
      <EditorToolbar
        editor={editor}
        draftSavedAt={draftSavedAt}
        editorAutoSaveStatus={editorAutoSaveStatus}
        onClearDraft={handleToolbarClearDraft}
        drafts={drafts}
        onSaveDraft={handleSaveAsDraft}
        onRestoreDraft={handleRestoreDraft}
        onDeleteDraft={handleDeleteDraft}
        showDraftsMenu={showDraftsMenu}
        setShowDraftsMenu={setShowDraftsMenu}
      />

      {/* Two column grid: Main Editor and Sticky Table of Contents sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start mt-4">
        
        {/* Main Editor Block */}
        <div className="lg:col-span-3 min-w-0 relative tiptap-editor-container">
          <EditorContent editor={editor} />
          
          {/* Editor Bubble Menus popup */}
          <EditorBubbleMenu editor={editor} />
          <LinkBubbleMenu editor={editor} />

          {/* Slash Command Dropdowns */}
          <AnimatePresence>
            {slashMenuOpen && (
              <SlashMenu
                open={slashMenuOpen}
                query={slashMenuQuery}
                selectedIndex={slashMenuIndex}
                onClose={() => setSlashMenuOpen(false)}
                onApplyIndex={(idx) => applySlashCommandAtIndex(idx)}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Dynamic Table of Contents Sidebar Pane */}
        <div className="lg:col-span-1 bg-slate-50/70 border border-slate-200/60 rounded-xl p-4 sticky top-20 space-y-3.5 shadow-xs select-none">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200/50">
            <span className="text-[10px] font-bold tracking-wide uppercase text-slate-500 font-mono">
              Table of Contents
            </span>
            {headings.length > 0 && (
              <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-md font-mono">
                {headings.length} headings
              </span>
            )}
          </div>

          {headings.length === 0 ? (
            <div className="py-2.5 text-left text-[10.5px] text-slate-400 font-light leading-relaxed">
              💡 Headings (H1, H2) you write in the story will automatically populate this outline map. Click lines to scroll view.
            </div>
          ) : (
            <nav className="space-y-1 max-h-[290px] overflow-y-auto pr-1">
              {headings.map((heading) => {
                // Indent level based on heading depth
                const indent = heading.level === 1 ? "pl-0 font-semibold text-slate-700" : heading.level === 2 ? "pl-3 text-slate-500 font-normal" : "pl-6 text-slate-400 font-light";
                return (
                  <button
                    key={heading.id}
                    type="button"
                    onClick={() => scrollToHeading(heading.pos)}
                    className={`w-full text-left text-xs ${indent} py-1 hover:text-purple-600 hover:bg-purple-50/40 px-2 rounded-md transition line-clamp-1 truncate block focus:outline-none`}
                  >
                    {heading.text}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

// 8. HIGH-PERFORMANCE STATIC JSON TO RICH RENDER PIPELINE (WITH ZERO RUNTIME LIBRARIES)
export function renderTiptapJsonToHtml(json: any): string {
  if (!json || typeof json !== "object") return "";

  if (json.type === "doc") {
    return (json.content || []).map(renderTiptapNode).join("");
  }
  return "";
}

function renderTiptapNode(node: any): string {
  if (!node) return "";

  const renderChildren = (): string => {
    if (!node.content) return "";
    return node.content.map(renderTiptapNode).join("");
  };

  switch (node.type) {
    case "text": {
      let text = node.text || "";
      text = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      if (node.marks) {
        for (const mark of node.marks) {
          if (mark.type === "bold") {
            text = `<strong>${text}</strong>`;
          } else if (mark.type === "italic") {
            text = `<em>${text}</em>`;
          } else if (mark.type === "underline") {
            text = `<u>${text}</u>`;
          } else if (mark.type === "strike") {
            text = `<s>${text}</s>`;
          } else if (mark.type === "highlight") {
            const color = mark.attrs?.color ? ` style="background-color: ${mark.attrs.color}; px-1 rounded-sm"` : "";
            text = `<mark${color}>${text}</mark>`;
          } else if (mark.type === "link") {
            const href = mark.attrs?.href || "#";
            text = `<a href="${href}" target="_blank" rel="noopener noreferrer" class="text-purple-600 hover:underline font-medium">${text}</a>`;
          } else if (mark.type === "code") {
            text = `<code class="bg-[#fafafa] border border-slate-200 text-pink-600 px-1.5 py-0.5 rounded font-mono text-[90%]">${text}</code>`;
          }
        }
      }
      return text;
    }
    case "paragraph": {
      if (!node.content || node.content.length === 0) {
        return "<p><br/></p>";
      }
      return `<p>${renderChildren()}</p>`;
    }
    case "heading": {
      const level = node.attrs?.level || 1;
      // Convert Tiptap heading level to correct nested H elements matching the existing system hierarchy
      return `<h${level + 1}>${renderChildren()}</h${level + 1}>`;
    }
    case "blockquote": {
      return `<blockquote class="border-l-4 border-purple-500 bg-slate-50/70 p-4 rounded-r-xl italic my-4 text-slate-700">${renderChildren()}</blockquote>`;
    }
    case "bulletList": {
      return `<ul class="list-disc pl-6 mb-4 space-y-1">${renderChildren()}</ul>`;
    }
    case "orderedList": {
      return `<ol class="list-decimal pl-6 mb-4 space-y-1">${renderChildren()}</ol>`;
    }
    case "taskList": {
      return `<ul class="list-none pl-1 mb-4 space-y-1.5">${renderChildren()}</ul>`;
    }
    case "taskItem": {
      const checked = node.attrs?.checked;
      const checkbox = checked
        ? '<span class="text-purple-600 select-none mr-2 font-bold font-mono">☑</span>'
        : '<span class="text-slate-400 select-none mr-2 font-bold font-mono">☐</span>';
      return `<li class="flex items-start">${checkbox}<span class="flex-1 ${checked ? "line-through text-slate-400" : "text-slate-750"}">${renderChildren()}</span></li>`;
    }
    case "listItem": {
      return `<li>${renderChildren()}</li>`;
    }
    case "codeBlock": {
      const language = node.attrs?.language || "python";
      // Render as modular CodeBlockRenderer visual container directly
      return `<div class="bg-[#0b0e14] rounded-2xl border border-slate-800 overflow-hidden shadow-lg relative font-mono text-xs my-6 text-left select-text">
        <div class="flex items-center justify-between bg-slate-900 px-4 py-2 border-b border-white/5 select-none text-slate-400">
          <div class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span class="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            <span class="text-[10px] ml-2 font-mono">${language}.py</span>
          </div>
        </div>
        <pre class="p-4 overflow-x-auto text-slate-300 leading-6 select-text whitespace-pre"><code>${renderChildren()}</code></pre>
      </div>`;
    }
    case "horizontalRule": {
      return '<hr class="border-t border-slate-200 my-6" />';
    }
    case "image": {
      const src = node.attrs?.src || "";
      const alt = node.attrs?.alt || "Inline block visual";
      const caption = node.attrs?.caption || "";
      const widthStyle = node.attrs?.width ? ` style="width: ${node.attrs.width}; max-width: 100%; height: auto;"` : "";
      // Render as modular ImageRenderer visual container directly
      return `<div class="my-6 max-w-full text-center select-none">
        <img src="${src}" alt="${alt}"${widthStyle} class="rounded-xl shadow-lg border border-slate-100 max-h-[380px] object-contain mx-auto" />
        ${caption ? `<p class="text-[10.5px] italic text-slate-400 mt-2 font-sans font-light select-none">🏷️ ${caption}</p>` : ""}
      </div>`;
    }
    default:
      return renderChildren();
  }
}

export function renderTiptapContent(content: string): string {
  if (!content) return "";
  const trimmed = content.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const json = JSON.parse(trimmed);
      return renderTiptapJsonToHtml(json);
    } catch (e) {
      // Fallback
    }
  }
  return content;
}
