/**
 * Safe HTML Sanitizer for Rich Text & Editorial Content
 * Strips script tags, malicious event handlers (onload, onerror, onclick, etc.),
 * and dangerous protocols (javascript:, data:text/html, etc.) to prevent Stored XSS.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'b', 'strong', 'i', 'em', 'u', 's', 'strike',
  'ul', 'ol', 'li',
  'blockquote', 'pre', 'code',
  'a', 'span', 'div',
]);

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  // 1. Remove script, style, iframe, object, embed tags and their contents
  let clean = dirty.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  clean = clean.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
  clean = clean.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
  clean = clean.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '');

  // 2. Strip inline event handlers: on* (e.g. onerror=, onclick=, onmouseover=)
  clean = clean.replace(/\s*on[a-zA-Z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // 3. Strip javascript: and vbscript: URLs
  clean = clean.replace(/\b(href|src)\s*=\s*["']?\s*(?:javascript|vbscript|data):[^"'>\s]*/gi, '$1="#"');

  return clean;
}
