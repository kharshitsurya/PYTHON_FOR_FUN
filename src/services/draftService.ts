/**
 * draftService
 * Manages client-side autosave registries, draft recoveries,
 * and form caching to ensure users never lose work during page shifts.
 */
export const draftService = {
  /**
   * Serializes active component forms memory into persistent client cache.
   */
  saveDraft<T>(key: string, data: T): void {
    if (!key) return;
    try {
      localStorage.setItem(`pff_draft_${key}`, JSON.stringify(data));
    } catch {
      // Safe fail for browser lockouts
    }
  },

  /**
   * Hydrates previous session worksheets or returns backup templates cleanly.
   */
  loadDraft<T>(key: string, fallback: T): T {
    if (!key) return fallback;
    try {
      const persisted = localStorage.getItem(`pff_draft_${key}`);
      if (!persisted) return fallback;
      return JSON.parse(persisted) as T;
    } catch {
      return fallback;
    }
  },

  /**
   * Wipes matching workspaces cache clean on submission actions.
   */
  clearDraft(key: string): void {
    if (!key) return;
    try {
      localStorage.removeItem(`pff_draft_${key}`);
    } catch {
      // Safe catch for permissions blocks
    }
  },

  /**
   * Mass deletes all registered cached worksheets under a target prefix.
   */
  clearAllDrafts(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(k => {
        if (k.startsWith("pff_draft_")) {
          localStorage.removeItem(k);
        }
      });
    } catch {
      // Safe catch
    }
  }
};
