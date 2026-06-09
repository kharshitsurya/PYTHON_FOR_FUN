import { DifficultyLevel } from "./uploads";

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  publicationDate: string;
  author: string;
  authorRole: string;
  category: string;
  readTime: string;
  tags: string[];
  imageColor: string;
  difficulty: DifficultyLevel;
  likes?: number;
  codeSnippet?: string;
  customCoverImage?: string;
  uploadedFiles?: { name: string; size: string; type: string; url: string; }[];
}

export type BlogArticle = BlogPost;

export interface DraftState {
  id?: string;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  difficulty: DifficultyLevel;
  isSaved: boolean;
  lastSaved?: string;
}
