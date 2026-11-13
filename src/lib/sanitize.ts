/**
 * Strict HTML Sanitizer for Rich Text & Editorial Content (Edge / Cloudflare Workers compatible)
 * Enforces tag/attribute/protocol allowlists and decodes HTML entities before protocol inspection
 * to neutralize Stored XSS vectors without requiring jsdom.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'b', 'strong', 'i', 'em', 'u', 's', 'strike',
  'ul', 'ol', 'li',
  'blockquote', 'pre', 'code',
  'a', 'span', 'div',
]);

const VOID_TAGS = new Set(['br', 'hr']);

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

const DANGEROUS_CONTAINER_TAGS = [
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math',
  'noscript', 'template', 'textarea', 'title', 'xmp', 'form',
];

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&colon;/gi, ':')
    .replace(/&tab;|&newline;/gi, '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function sanitizeUrl(rawUrl: string): string | null {
  const decoded = decodeHtmlEntities(rawUrl)
    .replace(/[\u0000-\u001F\u007F\s]+/g, '')
    .trim();

  if (!decoded) return null;
  if (decoded.startsWith('/') && !decoded.startsWith('//')) return rawUrl.trim();
  if (decoded.startsWith('#')) return rawUrl.trim();

  try {
    const parsed = new URL(decoded);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return rawUrl.trim();
    }
  } catch {
    return null;
  }

  return null;
}

function sanitizeStyle(rawStyle: string): string | null {
  const allowedProps = new Set(['text-align', 'text-decoration-color']);
  const safeDeclarations: string[] = [];

  for (const decl of rawStyle.split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (!allowedProps.has(prop)) continue;
    if (/expression|url\s*\(|javascript|behavior|@import/i.test(val)) continue;
    if (/^[a-zA-Z0-9#(),.\s-%]+$/.test(val)) {
      safeDeclarations.push(`${prop}: ${val}`);
    }
  }

  return safeDeclarations.length > 0 ? safeDeclarations.join('; ') : null;
}

function sanitizeAttributes(tagName: string, attrString: string): string {
  if (!attrString) return '';

  const kept: string[] = [];
  let hasTargetBlank = false;
  let hasRel = false;

  // Match key="val", key='val', key=unquoted, or boolean attributes
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(attrString)) !== null) {
    const attrName = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';

    // Never allow event handlers or srcdoc
    if (attrName.startsWith('on') || attrName === 'srcdoc' || attrName === 'src') {
      continue;
    }

    if (attrName === 'class') {
      const safeClass = rawVal.replace(/[^a-zA-Z0-9_\-\s:]/g, '').trim();
      if (safeClass) kept.push(`class="${safeClass}"`);
      continue;
    }

    if (attrName === 'style') {
      const safeStyle = sanitizeStyle(rawVal);
      if (safeStyle) kept.push(`style="${safeStyle}"`);
      continue;
    }

    if (tagName === 'a') {
      if (attrName === 'href') {
        const safeHref = sanitizeUrl(rawVal);
        if (safeHref) {
          const escapedHref = safeHref.replace(/"/g, '&quot;');
          kept.push(`href="${escapedHref}"`);
        }
      } else if (attrName === 'target') {
        if (rawVal === '_blank' || rawVal === '_self') {
          kept.push(`target="${rawVal}"`);
          if (rawVal === '_blank') hasTargetBlank = true;
        }
      } else if (attrName === 'rel') {
        hasRel = true;
        kept.push('rel="noopener noreferrer"');
      } else if (attrName === 'title') {
        const safeTitle = rawVal.replace(/["<>]/g, '').trim();
        if (safeTitle) kept.push(`title="${safeTitle}"`);
      }
    }
  }

  if (tagName === 'a' && hasTargetBlank && !hasRel) {
    kept.push('rel="noopener noreferrer"');
  }

  return kept.length > 0 ? ' ' + kept.join(' ') : '';
}

export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  let clean = dirty;

  // 1. Strip dangerous container elements and their inner contents
  for (const tag of DANGEROUS_CONTAINER_TAGS) {
    const containerRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    clean = clean.replace(containerRegex, '');
    const selfClosingRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    clean = clean.replace(selfClosingRegex, '');
  }

  // 2. Strip HTML comments
  clean = clean.replace(/<!--[\s\S]*?-->/g, '');

  // 3. Filter remaining tags strictly against ALLOWED_TAGS
  clean = clean.replace(/<\/?([a-zA-Z][a-zA-Z0-9:-]*)\b([^>]*)>/g, (fullMatch, rawTag, attrs) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }

    const isClosing = fullMatch.startsWith('</');
    if (isClosing) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const safeAttrs = sanitizeAttributes(tag, attrs || '');
    return VOID_TAGS.has(tag) ? `<${tag}${safeAttrs} />` : `<${tag}${safeAttrs}>`;
  });

  return clean;
}
