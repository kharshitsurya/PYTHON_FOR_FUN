import { DifficultyLevel } from "./uploads";

export interface PythonCode {
  id: string;
  title: string;
  description: string;
  code: string;
  difficulty: DifficultyLevel;
  tags: string[];
  author: string;
  category: string;
  likes: number;
  commentsCount: number;
  outputProofText?: string;
  uploadedFiles?: { name: string; size: string; type: string; url: string; }[];
  
  // DB-persisted metadata
  author_id?: string;
  slug?: string;
  status?: "draft" | "pending_review" | "published" | "rejected";
  created_at?: string;
  updated_at?: string;
}

export type PythonCodeExample = PythonCode;

