import { 
  PythonCodeExample, 
  TurtleSample, 
  ProjectItem, 
  BlogArticle, 
  PendingSubmission 
} from "../types";

/**
 * uploadService
 * Manages submissions creations, formats payload structures for database inserts,
 * and handles reader conversions of file handles (text py/json files, images).
 */
export const uploadService = {
  /**
   * Helper utility wrapping standard browser FileReader API into a promise.
   * Reads target upload files as UTF-8 string data.
   */
  readAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string || "");
      reader.onerror = () => reject(new Error("Failed reading text stream from file hook."));
      reader.readAsText(file);
    });
  },

  /**
   * Reads raw picture uploads and returns localized base64 strings for instant preview.
   */
  readAsDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string || "");
      reader.onerror = () => reject(new Error("Failed rendering preview data URL."));
      reader.readAsDataURL(file);
    });
  },

  /**
   * Prepares and formats standard submitted timestamp strings.
   */
  getSubmittedTimestamp(): string {
    return new Date().toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric", 
      year: "numeric" 
    });
  },

  /**
   * Builds the formatted PendingSubmission wrapper for standard Python code items.
   */
  createPythonSubmission(newCode: PythonCodeExample): PendingSubmission {
    return {
      id: `pend-py-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "python",
      title: newCode.title,
      author: newCode.author,
      submittedAt: this.getSubmittedTimestamp(),
      data: newCode
    };
  },

  /**
   * Builds the formatted PendingSubmission wrapper for Turtle sample items.
   */
  createTurtleSubmission(newTurtle: TurtleSample): PendingSubmission {
    return {
      id: `pend-turtle-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "turtle",
      title: newTurtle.title,
      author: newTurtle.author,
      submittedAt: this.getSubmittedTimestamp(),
      data: newTurtle
    };
  },

  /**
   * Builds the formatted PendingSubmission wrapper for full classroom Projects.
   */
  createProjectSubmission(newProj: ProjectItem): PendingSubmission {
    return {
      id: `pend-project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "project",
      title: newProj.title,
      author: newProj.author,
      submittedAt: this.getSubmittedTimestamp(),
      data: newProj
    };
  },

  /**
   * Builds the formatted PendingSubmission wrapper for custom Blogs.
   */
  createBlogSubmission(newBlog: BlogArticle): PendingSubmission {
    return {
      id: `pend-blog-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: "blog",
      title: newBlog.title,
      author: newBlog.author,
      submittedAt: this.getSubmittedTimestamp(),
      data: newBlog
    };
  },

  /**
   * Simulates async networking / API posting steps.
   * Promotes seamless drop-in transition to real fetch/Supabase client hooks.
   */
  async simulateUploadDelay<T>(payload: T, delayMs: number = 800): Promise<T> {
    return new Promise(resolve => setTimeout(() => resolve(payload), delayMs));
  }
};
