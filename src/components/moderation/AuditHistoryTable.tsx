import React from "react";
import { 
  Search, 
  Trash2, 
  ArchiveRestore,
  Clock,
  Check,
  X
} from "lucide-react";
import { getTypeIcon, getTypeStyle } from "./SubmissionCard";

import { AuditHistoryRecord } from "../../types/moderation";

interface AuditHistoryTableProps {
  filteredHistory: AuditHistoryRecord[];
  auditHistory: AuditHistoryRecord[];
  selectedHistoryId: string | null;
  setSelectedHistoryId: (id: string | null) => void;
  purgeHistory: () => void;
  historySearchTerm: string;
  setHistorySearchTerm: (term: string) => void;
  historyTypeFilter: string;
  setHistoryTypeFilter: (filter: any) => void;
  historyDecisionFilter: string;
  setHistoryDecisionFilter: (filter: any) => void;
}

export const AuditHistoryTable: React.FC<AuditHistoryTableProps> = ({
  filteredHistory,
  auditHistory,
  selectedHistoryId,
  setSelectedHistoryId,
  purgeHistory,
  historySearchTerm,
  setHistorySearchTerm,
  historyTypeFilter,
  setHistoryTypeFilter,
  historyDecisionFilter,
  setHistoryDecisionFilter
}) => {
  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <span>Audit decision records</span>
          <span className="text-slate-405 font-semibold">({filteredHistory.length} logged)</span>
        </h3>
        
        {auditHistory.length > 0 && (
          <button
            type="button"
            onClick={purgeHistory}
            className="bg-red-50 hover:bg-red-500 border border-red-200 hover:border-red-500 text-red-650 hover:text-white px-2.5 py-1 rounded-lg text-[9.5px] font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-1 cursor-pointer shadow-4xs active:scale-95"
            title="Purge logs"
          >
            <Trash2 className="w-3 h-3" />
            <span>Wipe Log DB</span>
          </button>
        )}
      </div>

      {/* Audit log filters sidebar toolbox */}
      <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3 shadow-3xs">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Query title, creator model, moderator..."
            value={historySearchTerm}
            onChange={(e) => setHistorySearchTerm((e.target as HTMLInputElement).value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-purple-500/20 focus:outline-none focus:border-purple-500 text-slate-800 transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1 text-left">
            <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-450 block pl-0.5">Submission type:</label>
            <select
              value={historyTypeFilter}
              onChange={(e) => setHistoryTypeFilter((e.target as HTMLSelectElement).value as any)}
              className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs text-slate-755 font-medium focus:ring-2 focus:ring-purple-500/20 focus:outline-none outline-none"
            >
              <option value="all">All Submission Types</option>
              <option value="python">Python Scripts</option>
              <option value="turtle">Turtle Drawing</option>
              <option value="project">Lesson Projects</option>
              <option value="blog">Creative Blogs</option>
            </select>
          </div>

          <div className="space-y-1 text-left">
            <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-450 block pl-0.5">Decision Filter:</label>
            <select
              value={historyDecisionFilter}
              onChange={(e) => setHistoryDecisionFilter((e.target as HTMLSelectElement).value as any)}
              className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs text-slate-755 font-medium focus:ring-2 focus:ring-purple-500/20 focus:outline-none outline-none"
            >
              <option value="all">All Actions</option>
              <option value="Approved">Approved Submittals</option>
              <option value="Rejected">Rejected Submittals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit log entries list */}
      <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
        {filteredHistory.length === 0 ? (
          <div className="border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-450 text-xs font-light bg-slate-50/50 shadow-3xs">
            <ArchiveRestore className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            No matching log tracks found. Perform audit actions above to log decisions.
          </div>
        ) : (
          filteredHistory.map((record) => {
            const isSelected = selectedHistoryId === record.id;
            const thumbnail = record.type === "turtle" ? record.data.proofImage : 
                              record.type === "project" ? record.data.outputProofImage : 
                              record.type === "blog" ? (record.data.customCoverImage || null) : null;
            
            return (
              <div
                key={record.id}
                onClick={() => setSelectedHistoryId(record.id)}
                className={`w-full p-4 border rounded-2xl text-left transition duration-150 cursor-pointer shadow-3xs flex flex-col justify-between select-none relative ${
                  isSelected 
                    ? "bg-slate-50/70 border-purple-400 ring-1 ring-purple-400" 
                    : "bg-white border-slate-150 hover:border-slate-300 hover:shadow-2xs"
                }`}
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between w-full">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border flex items-center gap-1 ${getTypeStyle(record.type)}`}>
                      {getTypeIcon(record.type)}
                      <span>{record.type}</span>
                    </span>

                    <span className={`px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase border flex items-center gap-1 ${
                      record.decision === "Approved" 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-extrabold" 
                        : "bg-red-50 border-red-200 text-red-750 font-extrabold"
                    }`}>
                      {record.decision === "Approved" ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <X className="w-2.5 h-2.5 stroke-[3]" />}
                      <span>{record.decision}</span>
                    </span>
                  </div>

                  {/* Record info header */}
                  <div className="flex items-start gap-3">
                    {thumbnail && (
                      <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden shrink-0 mt-0.5 shadow-4xs">
                        <img src={thumbnail} alt="thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 leading-tight">
                      <h4 className="text-xs font-bold text-slate-800 line-clamp-2 pr-1">
                        {record.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        Author handle: <span className="font-semibold text-slate-605">@{record.author}</span>
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-2.5 mt-1.5 space-y-1 text-[9.5px] text-slate-400 font-mono">
                    <p className="flex justify-between">
                      <span>Reviewed by:</span>
                      <span className="font-bold text-slate-550">@{record.actedBy}</span>
                    </p>
                    <p className="flex justify-between">
                      <span>Action stamp:</span>
                      <span className="font-semibold">{record.decidedAt}</span>
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
