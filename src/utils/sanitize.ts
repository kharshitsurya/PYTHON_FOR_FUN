import DOMPurify from "dompurify";

/**
 * Robustly sanitizes user-generated HTML to protect against XSS injections
 * while preserving styling, formatting, images, code blocks, and links.
 * Used uniformly across the entire system.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return "";
  
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "h1", "h2", "h3", "h4", "h5", "h6",
      "p", "br", "strong", "em", "u", "s", "span",
      "ul", "ol", "li", "a", "blockquote", "pre", "code",
      "img", "div"
    ],
    ALLOWED_ATTR: [
      "href", "target", "rel", "src", "alt", "class", "style", "width", "height", "caption", "id"
    ],
  });
}
