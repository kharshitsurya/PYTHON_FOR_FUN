import { ContentType } from "../constants/contentTypes";

export interface CommentReply {
  id: string;
  author: string;
  content: string;
  date: string;
  moderationState?: "approved" | "pending" | "hidden" | "deleted";
}

export interface Comment {
  id: string;
  itemId: string;
  itemType: ContentType;
  author: string;
  content: string;
  date: string;
  category?: string; // "Idea", "Question", "Appreciation", "Bug"
  likes: number;
  likedBy: string[]; // List of usernames who liked it
  replies?: CommentReply[];
  moderationState?: "approved" | "pending" | "hidden" | "deleted";
  reports?: string[]; // Username of reporters
  isFlagged?: boolean;
}
