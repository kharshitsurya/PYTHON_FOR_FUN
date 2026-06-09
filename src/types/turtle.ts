import { DifficultyLevel } from "./uploads";

export interface TurtleArtwork {
  id: string;
  title: string;
  description: string;
  code: string;
  difficulty: DifficultyLevel;
  tags: string[];
  author: string;
  likes: number;
  category?: string;
  proofImage?: string;
  coordFiles?: { name: string; size: string; type: string; url: string; }[];
  trinketEmbedUrl?: string;
}

export type TurtleSample = TurtleArtwork;

export interface TurtleTraceCommand {
  type: "line" | "circle" | "fill" | "clear" | "dot" | "write";
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cx?: number;
  cy?: number;
  r?: number;
  size?: number; // for dot
  text?: string; // for write
  align?: string; // for write
  font?: string; // for write
  isDown?: boolean;
  color?: string;
  width?: number;
  points?: [number, number][]; // coordinates for fill polygon
}
