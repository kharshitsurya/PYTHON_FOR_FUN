import { UserSession } from "../types/user";

/**
 * Checks if the logged-in user is the owner of a given content item.
 * Supports items with author, username, or ownerId fields.
 */
export function isOwner(
  item: { author?: string; username?: string; ownerId?: string } | undefined | null,
  user: UserSession | undefined | null
): boolean {
  if (!user || !user.isLoggedIn || !item) return false;
  
  const currentUsername = user.username.trim().toLowerCase();
  if (!currentUsername) return false;

  const itemAuthor = item.author?.trim().toLowerCase();
  const itemUsername = item.username?.trim().toLowerCase();
  const itemOwnerId = item.ownerId?.trim().toLowerCase();

  return (
    (itemAuthor !== undefined && itemAuthor === currentUsername) ||
    (itemUsername !== undefined && itemUsername === currentUsername) ||
    (itemOwnerId !== undefined && itemOwnerId === currentUsername)
  );
}

/**
 * Checks if the logged-in user is an administrator.
 */
export function isAdmin(user: UserSession | undefined | null): boolean {
  if (!user || !user.isLoggedIn) return false;
  return user.role === "admin" || user.isAdmin === true;
}

/**
 * Checks if the logged-in user can moderate items.
 * Moderation actions are allowed for admins and mentors.
 */
export function canModerate(user: UserSession | undefined | null): boolean {
  if (!user || !user.isLoggedIn) return false;
  return user.role === "admin" || user.role === "mentor" || user.isAdmin === true;
}

/**
 * Checks if the logged-in user can edit a given content item.
 * Editors can edit their own content, or moderate other contents if they have senior roles (admin/mentor).
 */
export function canEdit(
  item: { author?: string; username?: string; ownerId?: string } | undefined | null,
  user: UserSession | undefined | null
): boolean {
  if (!user || !user.isLoggedIn) return false;
  if (isOwner(item, user)) return true;
  return canModerate(user);
}

/**
 * Checks if the logged-in user can delete a given content item.
 * Standard users can delete their own items. Admins can delete any item.
 */
export function canDelete(
  item: { author?: string; username?: string; ownerId?: string } | undefined | null,
  user: UserSession | undefined | null
): boolean {
  if (!user || !user.isLoggedIn) return false;
  if (isOwner(item, user)) return true;
  return isAdmin(user);
}

/**
 * Checks if the logged-in user can publish directly to the live feed.
 * Admins and mentors can publish directly. Others (e.g. students) go through moderation review.
 */
export function canPublish(user: UserSession | undefined | null): boolean {
  if (!user || !user.isLoggedIn) return false;
  return canModerate(user);
}
