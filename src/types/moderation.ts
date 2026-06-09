import { DifficultyLevel } from "./uploads";
import { ContentType } from "../constants/contentTypes";

export interface ModerationItem {
  id: string;
  title: string;
  type: ContentType;
  author: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
  data: any;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface PendingSubmission {
  id: string;
  type: ContentType;
  title: string;
  author: string;
  submittedAt: string;
  data: any;
}

export interface AuditHistoryRecord {
  id: string;
  title: string;
  type: ContentType;
  author: string;
  submittedAt: string;
  reviewedAt: string;
  decision: "Approved" | "Rejected";
  moderatorNotes: string;
  data: any;
  decidedAt: string;
  actedBy: string;
}

