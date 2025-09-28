
# typora-wikilink-plugin

Obsidian-style `[[WikiLink]]` for Typora. When typing `[[Page]]`, it renders a link to `Page.md` in the **same directory**. If the file does not exist, it is **automatically created** with a header.

## Features
- `[[Page]]` → creates `Page.md` if missing and renders a link to it.
- `[[Page|Label]]` → link text becomes `Label`, file is still `Page.md`.
- `[[Sub/Dir/Page]]` → supports subfolders; missing folders/files will be created.
- `[[Page#Heading]]` → links to an anchor inside `Page.md` (file auto-created if missing).
- Works only for local Markdown files opened in Typora.

## Install
1. Quit Typora.
2. Copy this folder to one of the plugin directories:
   - macOS: `~/Library/Application Support/abnerworks.Typora/plugins/` or `~/.typora/plugins/`
   - Windows: `%APPDATA%\Typora\plugins\`
   - Linux: `~/.typora/plugins/`
3. Ensure the final layout looks like:
   ```
   plugins/
     wikilink/
       index.js
       plugin.json
       package.json
       LICENSE
       README.md
   ```
4. Start Typora. If there is a Plugins tab in Preferences, make sure this plugin is enabled.
5. Open a Markdown file from a folder, type `[[TestPage]]`, confirm `TestPage.md` appears in the same folder and the link is clickable.

## Notes
- Files are created **only during rendering** (not during “silent” parsing) to avoid duplicate creations while editing.
- If Typora cannot resolve the current file directory from the rendering environment, the plugin falls back to the current working directory. In normal usage, Typora provides the active file path to the renderer, so it will create in the same folder as the open document.
- Auto-creation is minimal: it writes `# Title` and nothing else.

## Development
- The plugin registers a Markdown-it inline rule named `wikilink` before `emphasis`.
- Environment: Typora’s plugin host runs Node.js and exposes `context.markdown.registerPlugin`.

## License
MIT
# typora-wikilink-plugin
