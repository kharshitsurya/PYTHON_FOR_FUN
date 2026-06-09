import React from "react";
import { Bookmark } from "lucide-react";
import { PythonCodeExample } from "../../types";

interface BookmarksWidgetProps {
  bookmarkedCodes: any[];
  setActivePage: (p: string) => void;
}

export const BookmarksWidget: React.FC<BookmarksWidgetProps> = ({
  bookmarkedCodes,
  setActivePage
}) => {
  return (
    <div className="space-y-4 text-left font-sans">
      <h2 className="font-display font-extrabold text-lg text-navy flex items-center gap-2 px-1">
        <Bookmark className="w-5 h-5 text-sky-600" />
        <span>Saved Bookmarks ({bookmarkedCodes.length})</span>
      </h2>

      {bookmarkedCodes.length === 0 ? (
        <div className="hand-dash p-8 text-center text-slate-400 rounded-xl bg-slate-50 border border-dashed border-slate-205">
          <p className="text-xs font-semibold text-slate-600">No saved bookmarks yet.</p>
          <p className="text-[10px] font-light mt-0.5 text-slate-410">Click 'Bookmark' inside the workspace to pin material!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookmarkedCodes.map((bc) => {
            const isTurtle = bc.id?.startsWith("t-");
            const isBlog = bc.id?.startsWith("blog-");
            const isProject = bc.id?.startsWith("proj-");
            
            let btnLabel = "Load Editor";
            let targetPage = "python";
            let typeLabel = "Python Code";
            let badgeBg = "bg-sky-50 text-sky-700 hover:bg-sky-500 hover:border-sky-500 hover:text-white";
            
            if (isTurtle) {
              btnLabel = "Open Canvas";
              targetPage = "turtle";
              typeLabel = "Turtle Art";
              badgeBg = "bg-teal-50 text-teal hover:bg-[#5F8F97] hover:border-[#5F8F97] hover:text-white";
            } else if (isBlog) {
              btnLabel = "Read Article";
              targetPage = "blogs";
              typeLabel = "Blog Post";
              badgeBg = "bg-amber-50 text-amber-700 hover:bg-amber-500 hover:border-amber-500 hover:text-white";
            } else if (isProject) {
              btnLabel = "View Blueprint";
              targetPage = "projects";
              typeLabel = "Project Idea";
              badgeBg = "bg-indigo-50 text-indigo-700 hover:bg-indigo-500 hover:border-indigo-500 hover:text-white";
            }

            return (
              <div key={bc.id} className="p-4 flex items-center justify-between bg-white border border-slate-150 rounded-xl shadow-xs hover:shadow-sm transition hover:border-slate-300">
                <div className="space-y-1 text-left min-w-0 flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase tracking-wider bg-slate-100 text-slate-600">
                      {typeLabel}
                    </span>
                    <h4 className="font-display font-bold text-xs text-navy leading-none truncate">{bc.title}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 font-light font-mono">
                    Category: {bc.category} {bc.difficulty ? `-- ${bc.difficulty}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage(`${targetPage}:${bc.id}`)}
                  className={`border font-bold text-[10px] px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0 ${badgeBg}`}
                  id={`dash-load-bookmarked-${bc.id}`}
                >
                  {btnLabel}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
