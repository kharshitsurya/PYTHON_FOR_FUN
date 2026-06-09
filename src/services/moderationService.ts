import { 
  PendingSubmission, 
  CommunitySubmission, 
  AuditHistoryRecord, 
  PythonCodeExample, 
  TurtleSample, 
  ProjectItem, 
  BlogArticle 
} from "../types";
import { CONTENT_TYPES } from "../constants/contentTypes";

const AUDIT_STORAGE_KEY = "pff_audit_history";
const PENDING_STORAGE_KEY = "pff_pending_submissions";

export const moderationService = {
  /**
   * Loads all historical audit decision records from local state store.
   */
  getAuditHistory(): AuditHistoryRecord[] {
    try {
      const stored = localStorage.getItem(AUDIT_STORAGE_KEY);
      return stored ? JSON.parse(stored) as AuditHistoryRecord[] : [];
    } catch {
      return [];
    }
  },

  /**
   * Registers a review decision (Approved/Rejected) in the history ledger.
   */
  logAuditDecision(
    submission: PendingSubmission,
    decision: "Approved" | "Rejected",
    moderatorNotes: string = "No notes provided."
  ): AuditHistoryRecord[] {
    const history = this.getAuditHistory();
    const record: AuditHistoryRecord = {
      id: `${submission.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: submission.title,
      type: submission.type,
      author: submission.author,
      submittedAt: submission.submittedAt,
      reviewedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      decision,
      moderatorNotes,
      data: submission.data,
      decidedAt: new Date().toLocaleDateString("en-US"),
      actedBy: "admin"
    };

    const updated = [record, ...history];
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Safe handle
    }
    return updated;
  },

  /**
   * Resets the entire audit log database.
   */
  clearAuditHistory(): void {
    try {
      localStorage.removeItem(AUDIT_STORAGE_KEY);
    } catch {
      // Safe catch
    }
  },

  /**
   * Loads all active items sitting in the pending audit queue.
   */
  getPendingSubmissions(): PendingSubmission[] {
    try {
      const stored = localStorage.getItem(PENDING_STORAGE_KEY);
      return stored ? JSON.parse(stored) as PendingSubmission[] : [];
    } catch {
      return [];
    }
  },

  /**
   * Saves raw queue lists back to persistent variables.
   */
  savePendingSubmissions(subs: PendingSubmission[]): void {
    try {
      localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(subs));
    } catch {
      // Safe handle
    }
  },

  /**
   * Constructs approved community item models corresponding to raw uploads.
   */
  convertToApprovedItem(submission: PendingSubmission): {
    item: PythonCodeExample | TurtleSample | ProjectItem | BlogArticle;
    communitySubmission?: CommunitySubmission;
  } {
    const finalData = { ...submission.data };
    let communitySubmission: CommunitySubmission | undefined;

    if (submission.type === CONTENT_TYPES.PYTHON) {
      communitySubmission = {
        id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: CONTENT_TYPES.PYTHON,
        title: finalData.title,
        description: finalData.description,
        code: finalData.code,
        tags: finalData.tags || [],
        author: finalData.author,
        difficulty: finalData.difficulty || "Beginner"
      };
    } else if (submission.type === CONTENT_TYPES.TURTLE) {
      communitySubmission = {
        id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: CONTENT_TYPES.TURTLE,
        title: finalData.title,
        description: finalData.description,
        code: finalData.code,
        tags: finalData.tags || [],
        author: finalData.author,
        difficulty: finalData.difficulty || "Beginner"
      };
    } else if (submission.type === CONTENT_TYPES.PROJECT) {
      communitySubmission = {
        id: finalData.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        type: CONTENT_TYPES.PROJECT,
        title: finalData.title,
        description: finalData.description || finalData.aimOfProject || "",
        code: finalData.sourceCode,
        tags: finalData.tags || [],
        author: finalData.author,
        difficulty: finalData.difficulty || "Beginner"
      };
    }

    return {
      item: finalData,
      communitySubmission
    };
  }
};
