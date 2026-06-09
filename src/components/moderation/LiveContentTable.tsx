import React from "react";
import { 
  Search, 
  Trash2, 
  ArchiveRestore,
  Terminal,
  Palette,
  Cpu,
  BookOpen,
  Filter
} from "lucide-react";

interface LiveItem {
  id: string;
  title: string;
  type: "python" | "turtle" | "project" | "blog";
  author: string;
  difficulty: string;
  details: string;
  category: string;
  item: any;
}

interface LiveContentTableProps {
  filteredLiveItems: LiveItem[];
  selectedLiveId: string | null;
  selectedLiveType: "python" | "turtle" | "project" | "blog" | null;
  setSelectedLiveId: (id: string | null) => void;
  setSelectedLiveType: (type: "python" | "turtle" | "project" | "blog" | null) => void;
  setLiveIdToDelete: (id: string | null) => void;
  setLiveTypeToDelete: (type: "python" | "turtle" | "project" | "blog" | null) => void;
  liveSearchTerm: string;
  setLiveSearchTerm: (term: string) => void;
  liveTypeFilter: string;
  setLiveTypeFilter: (filter: any) => void;
}

export const LiveContentTable: React.FC<LiveContentTableProps> = ({
  filteredLiveItems,
  selectedLiveId,
  selectedLiveType,
  setSelectedLiveId,
  setSelectedLiveType,
  setLiveIdToDelete,
  setLiveTypeToDelete,
  liveSearchTerm,
  setLiveSearchTerm,
  liveTypeFilter,
  setLiveTypeFilter
}) => {
  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <span>Published Live Posts</span>
          <span className="text-slate-405 font-semibold">({filteredLiveItems.length} listed)</span>
        </h3>
      </div>

      {/* Live Search panel */}
      <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3 shadow-3xs">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, author, category, or ID..."
            value={liveSearchTerm}
            onChange={(e) => setLiveSearchTerm((e.target as HTMLInputElement).value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-purple-500/20 focus:outline-none focus:border-purple-500 text-slate-855 transition outline-none"
          />
        </div>

        {/* Filter Row Badges */}
        <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-200/50">
          {[
            { id: "all", name: "All Types", icon: Filter },
            { id: "python", name: "Python Codes", icon: Terminal },
            { id: "turtle", name: "Turtle Drawing", icon: Palette },
            { id: "project", name: "Projects", icon: Cpu },
            { id: "blog", name: "Blogs", icon: BookOpen }
          ].map(f => {
            const isSelected = liveTypeFilter === f.id;
            const FIcon = f.icon;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setLiveTypeFilter(f.id as any);
                  setSelectedLiveId(null);
                  setSelectedLiveType(null);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition border border-transparent ${
                  isSelected 
                    ? "bg-slate-900 border border-slate-900 text-white shadow-3xs" 
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                <FIcon className="w-3.5 h-3.5" />
                <span>{f.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List of live items */}
      <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
        {filteredLiveItems.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-450 text-xs font-light bg-slate-50/50">
            <ArchiveRestore className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            No live posts matching criteria were found.
          </div>
        ) : (
          filteredLiveItems.filter((item, index, self) => self.findIndex(t => t.id === item.id && t.type === item.type) === index).map((liveItem) => {
            const isSelected = selectedLiveId === liveItem.id && selectedLiveType === liveItem.type;
            
            // Label badge colors mapping
            const badgeColors = 
              liveItem.type === "python" ? "bg-green-50 text-green-700 border-green-200" :
              liveItem.type === "turtle" ? "bg-[#FF9B6A]/10 text-[#FF9B6A] border-[#FF9B6A]/20" :
              liveItem.type === "project" ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
              "bg-purple-50 text-purple-750 border-purple-200";

            return (
              <div
                key={`${liveItem.type}-${liveItem.id}`}
                onClick={() => {
                  setSelectedLiveId(liveItem.id);
                  setSelectedLiveType(liveItem.type);
                }}
                className={`w-full p-4 border rounded-2xl text-left transition duration-150 relative flex flex-col justify-between group cursor-pointer shadow-3xs select-none ${
                  isSelected 
                    ? "bg-purple-50/40 border-purple-400 ring-1 ring-purple-400" 
                    : "bg-white border-slate-150 hover:bg-slate-50/50 hover:border-slate-250"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${badgeColors}`}>
                      {liveItem.type}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono font-semibold">
                      ID: {liveItem.id}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-[13px] text-slate-800 leading-snug group-hover:text-purple-600 transition tracking-tight">
                      {liveItem.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-light line-clamp-2 leading-relaxed">
                      {liveItem.details || "No description template provided."}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-450 font-sans">
                  <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                    <span className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-mono font-bold uppercase flex items-center justify-center">
                      {liveItem.author.substring(0, 2)}
                    </span>
                    <span className="text-[#FF9B6A] font-bold">@{liveItem.author}</span>
                  </span>
                  
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLiveIdToDelete(liveItem.id);
                      setLiveTypeToDelete(liveItem.type);
                    }}
                    className="flex items-center justify-center p-1.5 bg-red-50 hover:bg-red-500 border border-red-100 hover:border-red-500 text-red-600 hover:text-white rounded-lg cursor-pointer transition active:scale-90 shadow-3xs"
                    title="Delete Live Post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
