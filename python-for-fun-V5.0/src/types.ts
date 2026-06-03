export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface PythonCodeExample {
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
}

export interface TurtleSample {
  id: string;
  title: string;
  description: string;
  code: string;
  difficulty: DifficultyLevel;
  tags: string[];
  author: string;
  likes: number;
}

export interface BlogArticle {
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
}

export interface ProjectItem {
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
}

export interface UserSession {
  username: string;
  email: string;
  isLoggedIn: boolean;
  xp: number;
  unlockedRoadmap: string[];
  bookmarkedIds: string[];
}

export interface CommunitySubmission {
  id: string;
  type: "python" | "turtle" | "project";
  title: string;
  description: string;
  code: string;
  tags: string[];
  author: string;
  difficulty: DifficultyLevel;
}
