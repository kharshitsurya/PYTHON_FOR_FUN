export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "xp" | "achievement" | "system" | "comment";
  read: boolean;
  createdAt: string;
}
