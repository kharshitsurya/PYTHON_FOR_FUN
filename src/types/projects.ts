import { DifficultyLevel } from "./uploads";

export interface ProjectSubmission {
  id: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  tags: string[];
  author: string;
  features: string[];
  sourceCode: string;
  interactivePreviewLog: string[];
  category: string;
  likes?: number;
  aimOfProject?: string;
  buildTime?: string;
  concepts?: string[];
  steps?: { title: string; content: string; }[];
  assets?: { path: string; type: string; purpose: string; size: string; }[];
  documents?: { id: string; title: string; filename: string; size: string; type: string; }[];
  outputProofImage?: string;
  proofMediaList?: { id: string; name: string; url: string; type: string; }[];
  sandboxEnabled?: boolean;
}

export type ProjectItem = ProjectSubmission;
