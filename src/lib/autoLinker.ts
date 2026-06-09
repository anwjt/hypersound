function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
}

export function autoLinkContent(html: string, linksMap: Record<string, string>): string {
  if (!html) return html;

  // Normalize map to lowercase keys for case-insensitive matching
  const normalizedMap: Record<string, string> = {};
  Object.keys(linksMap).forEach(k => {
    normalizedMap[k.toLowerCase()] = linksMap[k];
  });

  // Sort keywords by length descending so "ASAP LABEL" is matched before "ASAP"
  const sortedKeywords = Object.keys(normalizedMap).sort((a, b) => b.length - a.length);
  if (sortedKeywords.length === 0) return html;

  // Build a giant regex. Note: we don't strictly use \b for non-English chars.
  // We use a broader match that checks boundaries roughly.
  const regexString = sortedKeywords.map(escapeRegExp).join('|');
  // Use positive lookahead/lookbehind for boundaries if possible, but standard \b is safer for English.
  // For mixed languages, we'll just match the string directly ignoring boundaries if it's non-word characters.
  // Let's use a simple global case-insensitive regex.
  const keywordsRegex = new RegExp(`(${regexString})`, 'gi');

  // Split HTML into tags and text nodes
  const tokens = html.split(/(<[^>]*>)/g);
  let inAnchor = false;

  const linkedTokens = tokens.map(token => {
    // If it's an anchor tag opening
    if (token.toLowerCase().startsWith('<a ')) {
      inAnchor = true;
      return token;
    }
    // If it's an anchor tag closing
    if (token.toLowerCase().startsWith('</a')) {
      inAnchor = false;
      return token;
    }
    // If it's any other HTML tag
    if (token.startsWith('<')) {
      return token;
    }

    // We are in a pure text node. If we are not inside an anchor tag, we can safely replace.
    if (!inAnchor) {
      // Note: we might replace something inside a text node that we just wrapped, 
      // but since we do it in one pass with a global regex, it won't double-wrap.
      let replacedText = token;
      let match;
      
      // We must avoid recursive replacements (e.g. if we wrap "Mochix" in <a href="...mochix...">, 
      // the next keyword might match inside the href!). But wait, we are replacing ALL matches in one pass!
      replacedText = token.replace(keywordsRegex, (matchedStr) => {
        const url = normalizedMap[matchedStr.toLowerCase()];
        if (url) {
          const separator = url.includes('?') ? '&' : '?';
          return `<a href="${url}${separator}ref=auto_link" class="seo-auto-link font-semibold text-primary hover:underline" style="text-decoration-color: var(--primary);">${matchedStr}</a>`;
        }
        return matchedStr;
      });

      return replacedText;
    }

    return token;
  });

  return linkedTokens.join('');
}
