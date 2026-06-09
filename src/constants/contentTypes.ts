export const CONTENT_TYPES = {
  PYTHON: "python",
  TURTLE: "turtle",
  PROJECT: "project",
  BLOG: "blog",
} as const;

export type ContentType = typeof CONTENT_TYPES[keyof typeof CONTENT_TYPES];

export const UPLOAD_CATEGORIES = {
  ANY_SAFE: "any_safe",
  PROFILE: "profile",
} as const;

export type UploadCategory = typeof UPLOAD_CATEGORIES[keyof typeof UPLOAD_CATEGORIES];
