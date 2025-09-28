
'use strict';

/**
 * typora-wikilink-plugin
 * Obsidian-style [[WikiLink]] with auto-create for Typora.
 *
 * Supported:
 *   [[Page]]
 *   [[Page|Label]]
 *   [[Page#Heading]]
 *   [[Sub/Dir/Page]]
 *
 * Behavior:
 *   - If the target file (Page.md) does not exist in the same directory as the current document,
 *     it will be created with a minimal header "# Page".
 *   - If a subdirectory is given (Sub/Dir/Page), missing directories will be created.
 */

const fs = require('fs');
const path = require('path');

function sanitizeFileName(name) {
  // Keep subpaths; basic sanitization for file names
  // Remove trailing/leading spaces and dots; prevent Windows-bad chars in leaf
  const parts = name.split('/').map(seg => seg.trim().replace(/[<>:"\\|?*]/g, '_'));
  return parts.join('/');
}

function splitAlias(s) {
  // Supports "target|label" with only the first '|' treated as splitter
  const bar = s.indexOf('|');
  if (bar === -1) return { target: s.trim(), label: s.trim() };
  return { target: s.slice(0, bar).trim(), label: s.slice(bar + 1).trim() };
}

function splitAnchor(s) {
  const hash = s.indexOf('#');
  if (hash === -1) return { base: s, anchor: '' };
  return { base: s.slice(0, hash), anchor: s.slice(hash) }; // keep '#...' for href
}

function ensureMdExtension(name) {
  if (name.toLowerCase().endsWith('.md')) return name;
  return name + '.md';
}

module.exports = {
  activate(context) {
    // Register markdown-it plugin
    context.markdown.registerPlugin((md) => {
      md.inline.ruler.before('emphasis', 'wikilink', function wikilinkRule(state, silent) {
        const start = state.pos;
        const max = state.posMax;

        if (start + 3 >= max) return false;
        if (state.src.charCodeAt(start) !== 0x5B /* [ */ ||
            state.src.charCodeAt(start + 1) !== 0x5B /* [ */) {
          return false;
        }

        // Find closing ']]'
        let end = start + 2;
        while (end < max) {
          if (state.src.charCodeAt(end) === 0x5D /* ] */ &&
              state.src.charCodeAt(end + 1) === 0x5D /* ] */) {
            break;
          }
          end++;
        }
        if (end >= max) return false; // no close

        const inner = state.src.slice(start + 2, end).trim();
        if (!inner) return false;

        if (!silent) {
          // Parse alias and anchor
          const { target, label } = splitAlias(inner);
          const { base, anchor } = splitAnchor(target);
          const clean = sanitizeFileName(base);

          // Resolve file path relative to current document directory
          const envDir =
            (state.env && (state.env.filePath || state.env.filepath || state.env.path)) ?
              path.dirname(state.env.filePath || state.env.filepath || state.env.path) :
              process.cwd();

          const relPath = ensureMdExtension(clean);
          const absPath = path.resolve(envDir, relPath);

          // Create directories/files if missing
          try {
            const absDir = path.dirname(absPath);
            if (!fs.existsSync(absDir)) {
              fs.mkdirSync(absDir, { recursive: true });
            }
            if (!fs.existsSync(absPath)) {
              const title = path.basename(relPath, path.extname(relPath));
              fs.writeFileSync(absPath, `# ${title}\n`);
            }
          } catch (e) {
            // Non-fatal: if FS fails, still render an href; console log for debug
            try { console.error('[wikilink] FS error:', e && e.message ? e.message : e); } catch (_) {}
          }

          // Emit link tokens
          const tokenOpen = state.push('link_open', 'a', 1);
          const href = './' + relPath.replace(/\\/g, '/') + anchor;
          tokenOpen.attrs = [['href', href]];

          const textToken = state.push('text', '', 0);
          textToken.content = label;

          state.push('link_close', 'a', -1);
        }

        state.pos = end + 2;
        return true;
      });
    });
  },
  deactivate() {}
};
