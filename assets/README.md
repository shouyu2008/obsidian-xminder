# README assets

These files are **placeholders**. Replace them with real captures before the next
release — the README (and therefore the Obsidian community-plugin page) renders
them directly.

| File | Format | Size | What to capture |
|------|--------|------|-----------------|
| `demo.gif` | animated GIF (or MP4→GIF), **< 2 MB** | 960×540 (16:9) | A 3–5 s loop: open a `.xmind` file → drag/edit a node → auto-save → `![[diagram.xmind]]` renders in a note. This is the first thing a visitor sees. |
| `screenshot-editor.png` | PNG | 960×540 | The editor: left toolbar, node being edited, multi-sheet tabs, light **or** dark theme. |
| `screenshot-embed.png` | PNG | 960×540 | A note with an embedded map preview (`![[diagram.xmind]]`) plus the `[[diagram.xmind]]` link form. |
| `screenshot-export.png` | PNG | 960×540 | The export result — Mermaid mindmap rendered in a note, and/or the generated `.canvas` file. |

## Capture tips

- Use a **dark theme** for the hero GIF and one screenshot, and a **light theme**
  for another — the plugin follows Obsidian's theme, and showing both is a selling
  point.
- Retina/HiDPI: capture at 2× and scale down to 960×540 so text stays crisp.
- Use a throwaway vault with a sample map; no personal note titles, vault names,
  or file paths in frame.
- Keep the GIF under 2 MB. If it is larger, shorten the loop, drop the frame rate
  to ~12 fps, or reduce the palette (`magick demo.gif -layers Optimize demo.gif`).
- Regenerating the placeholder images is not necessary — just overwrite the files,
  keeping the same names so the README links keep working.

## After replacing

Delete the `PLACEHOLDER` notes from this table, and remove the
`TODO(assets)` comments next to the images in `README.md` / `README.zh.md`.
