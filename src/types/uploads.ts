import { ContentType } from "../constants/contentTypes";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface UploadMetadata {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  difficulty: DifficultyLevel;
  tags: string[];
  category: string;
  author: string;
  createdAt: string;
  size?: string;
}

export interface CommunitySubmission {
  id: string;
  type: ContentType;
  title: string;
  description: string;
  code: string;
  tags: string[];
  author: string;
  difficulty: DifficultyLevel;
}
