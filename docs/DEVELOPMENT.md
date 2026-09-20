# Development

Engineering notes for XMinder. User-facing documentation lives in
[../README.md](../README.md) and [../README.zh.md](../README.zh.md).

## Requirements

| Tool | Version |
|------|---------|
| Node.js | 20.x (matches CI) |
| npm | 10.x |

## Setup

```bash
npm install
```

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | esbuild watch build (used together with an Obsidian test vault) |
| `npm run build` | `tsc --noEmit` + production esbuild bundle into `dist/` |
| `npm run build:clean` | Removes `dist/` first, then builds |
| `npm run typecheck` | Type check only |
| `npx eslint src` | Lint (Obsidian plugin-review rules + type-aware typescript-eslint) |
| `npm run version` | Syncs `manifest.json` + `versions.json` from `package.json` |

### Testing inside Obsidian

```bash
ln -s "$PWD" "/path/to/vault/.obsidian/plugins/obsidian-xminder"
```

Enable the plugin in *Settings → Community plugins*, then reload the app
(`Cmd/Ctrl + R`) after each rebuild.

## Project structure

```
src/
├── main.ts                     # Plugin entry point & lifecycle
├── settings.ts                 # Declarative settings (getSettingDefinitions)
├── i18n.ts                     # Internationalization (en / zh)
├── xmind/
│   ├── types.ts                # Internal node / sheet model
│   ├── parser.ts               # .xmind → XMindMultiSheetData (ZIP + JSON/XML)
│   ├── serializer.ts           # XMindMultiSheetData → .xmind (ZIP)
│   └── canvas.ts               # Export to Obsidian Canvas
├── views/
│   ├── XMindView.ts            # FileView + mind-elixir renderer
│   └── LayoutEngine.ts         # Custom layout engine for node positioning
└── markdown/
    ├── EmbedProcessor.ts       # ![[]] / [[]] post-processor (Reading view)
    └── LivePreviewProcessor.ts # CodeMirror extension (Live Preview)
```

## Architecture notes

A few non-obvious things that are easy to break:

- **mind-elixir re-renders the whole tree.** `refresh()` runs
  `this.nodes.innerHTML = ""` and rebuilds every `me-*` element. Anything holding
  a reference to a node (including a `MutationObserver` target) goes stale after
  a refresh. Prefer CSS over DOM observers — the node-editing visuals in
  `styles.css` are done that way on purpose.
- **Node editing is styled with `:has()`.** While editing, mind-elixir appends an
  absolutely positioned `#input-box` next to `span.text`. The rules at the bottom
  of `styles.css` hide the original text and let the input box size the topic, so
  the node grows and wraps exactly like it will after the edit. `min-width` is
  neutralised because mind-elixir sets one that only makes sense for the floating
  overlay. Keep the `[data-nodeid] > #input-box` scope so the summary/arrow-label
  editor is unaffected.
- **`LayoutEngine.customLinkDiv` replaces mind-elixir's connector drawing.** It is
  installed as `mind.linkDiv` before `init()` and is also called manually after
  edits and drags. It assumes `this.nodes` is `me-nodes` and that `me-root` exists.
- **Stylesheet linting forbids custom-element type selectors.** `me-main`,
  `me-tpc`, `me-root`, … trigger the "unknown type selector" warning in the plugin
  review. Use classes, attributes (`[data-nodeid]`) or structural selectors
  instead.
- **Type information must stay strict.** `tsconfig.json` enables `strict`, and
  `typescript-eslint` is pinned to a version whose
  `no-unnecessary-type-assertion` includes the contextual check. With
  `strictBindCallApply` off, `fn.bind(x)` degrades to `any` and hides real
  findings, which is how a batch of redundant type assertions previously slipped
  through to the plugin review.
- **Renaming happens in Obsidian's view header.** `XMindView.registerHeaderRename()`
  delegates a click on `.view-header-title` from `containerEl` (Obsidian
  re-creates the title element whenever the header updates) and makes that
  element `contenteditable="plaintext-only"` in place — no `<input>`, so no box
  is drawn and the caret alone marks edit mode. The folder breadcrumb
  (`.view-header-title-parent`) is hidden for the duration. Use `evt.targetNode`
  together with `.instanceOf()` so clicks keep working in popout windows, and
  scope every rule to `[data-type="xmind-view"]` so no other view is affected.
- **File writes go through the Vault API.** `vault.createBinary` /
  `vault.modifyBinary` keep Obsidian's file index and modification time in sync;
  `vault.adapter.writeBinary` bypasses both, which left newly created files
  missing from the file explorer (and therefore not renameable) for a moment.

## XMind file format

`.xmind` is a ZIP archive. XMinder reads `content.json` (XMind 8+ / ZEN) and falls
back to legacy `content.xml`, which is upgraded to `content.json` on first save.
Writes always produce `content.json` plus a minimal `metadata.json`.

Round-tripped fields (see `xmind/parser.ts` and `xmind/serializer.ts`):

| Field | Notes |
|-------|-------|
| `title`, `children.attached` | Topic text and hierarchy |
| `notes.plain` / `notes.realHTML` | Read as plain text |
| `labels`, `markers`, `href` | Preserved |
| `branch` | Only `folded` |
| `style.properties` | `background-color`, `color`, `font-size`, `font-weight`, `font-style`, `border-color` |

Everything else in the original file — relationships, boundaries, summaries,
attachments/images, custom themes, non-default structures, thumbnails — is **not**
carried over, because the file is rebuilt from the internal model. Adding
pass-through preservation for unknown JSON is the single highest-value fidelity
improvement (see "Ideas" below).

## Testing

There is no automated test suite yet. The pure modules are the best first target:

- `xmind/parser.ts` and `xmind/serializer.ts` — parse → serialize → parse round-trips
  against real `.xmind` fixtures.
- `xmind/canvas.ts` — deterministic string output.
- `LayoutEngine.ts` — the custom layout maths (subtree heights, level gaps), which
  is currently only covered by manual testing.

A CI gate for `typecheck` + `eslint` + `build` on pull requests is also missing;
the release workflow only runs on tags.

## Release process

1. Bump the version (and the changelog if there is one):

   ```bash
   # edit "version" in package.json, then:
   npm run version          # updates manifest.json and versions.json, git-adds them
   npm install --package-lock-only
   ```

2. Build and check the artifacts:

   ```bash
   npm run build            # dist/main.js, dist/manifest.json, dist/styles.css
   ```

3. Commit, tag and push:

   ```bash
   git commit -am "release: vX.Y.Z"
   git tag X.Y.Z
   git push origin master --tags
   ```

The tag triggers [`.github/workflows/release.yml`](../.github/workflows/release.yml),
which runs `npm ci` + `npm run build`, attests the artifacts and creates the GitHub
release with the three required files.

### `versions.json`

Maps released plugin versions to the minimum Obsidian version they need, so users
on older apps keep getting a compatible release:

```json
{
  "1.10.0": "1.8.7",
  "1.11.0": "1.13.0"
}
```

`npm run version` appends the new entry automatically from `manifest.json`.

## Dependencies

| Package | Purpose |
|---------|---------|
| [mind-elixir](https://github.com/SSShooter/mind-elixir-core) | Interactive mind map renderer |
| [jszip](https://stuk.github.io/jszip/) | Read/write `.xmind` ZIP archives |
| [obsidian](https://github.com/obsidianmd/obsidian-api) | Plugin API types |
| [esbuild](https://esbuild.github.io/) | Bundler |
| [typescript](https://www.typescriptlang.org/) | Type checking |
| [eslint-plugin-obsidianmd](https://www.npmjs.com/package/eslint-plugin-obsidianmd) | Plugin-review lint rules |

## Platform support

| Platform | Status |
|----------|--------|
| macOS / Windows / Linux | ✅ Fully supported |
| Obsidian Mobile (iOS / Android) | ✅ Supported |

## Ideas / known gaps

- Preserve unknown `content.json` fields on save (see the fidelity table above).
- Import: Markdown outline → mind map, OPML / FreeMarker / Mermaid → mind map.
- Export: PNG / SVG (mind-elixir can already render both), Markdown outline.
- Node search, notes/labels editing, collapse-all.
- Atomic writes + backup before overwriting a `.xmind` file.
