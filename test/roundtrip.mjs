/**
 * Round-trip fidelity test.
 *
 * Builds a .xmind that contains everything XMind stores but XMinder does not
 * display, runs it through the same parse -> edit -> save path the view uses,
 * and asserts that nothing was dropped.
 *
 * Run with `npm test`. The modules under test are bundled first because they
 * import `i18n`, which imports `obsidian` at runtime.
 */
import { build } from "esbuild";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "node_modules", ".cache", "xmind-roundtrip");
const require = createRequire(import.meta.url);

const results = [];
function check(label, ok, detail) {
  results.push(`${ok ? "✅" : "❌"} ${label}${detail ? `  ${detail}` : ""}`);
  return ok;
}
const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// --------------------------------------------------------------------------
// Fixture: a sheet/topic carrying every field XMinder does not model
// --------------------------------------------------------------------------
const contentJson = [
  {
    id: "sheet-1",
    class: "sheet",
    title: "画布 1",
    theme: { id: "theme-a", name: "Snowbrush" },
    topicPositioning: "fixed",
    structureClass: "org.xmind.ui.map.unbalanced",
    extensions: [{ provider: "org.xmind.ui.map.unbalanced" }],
    rootTopic: {
      id: "root",
      class: "topic",
      title: "研发管理系统",
      structureClass: "org.xmind.ui.logic.right",
      notes: { plain: { content: "这是备注" }, realHTML: { content: "<p>这是备注</p>" } },
      labels: ["重要"],
      markers: [{ markerId: "priority-1" }],
      href: "https://example.com",
      style: { id: "s1", properties: { "fo:color": "#ffffff", "svg:fill": "#4c4f69" } },
      extensions: [{ provider: "org.xmind.ui.topic" }],
      image: { url: "resources/attachment.png", width: 100, height: 80 },
      summaries: [{ id: "sum1", range: "(0,1)" }],
      boundaries: [{ id: "b1", range: "(0,1)", title: "边界" }],
      relationships: [{ id: "r1", end1Id: "a", end2Id: "b", title: "关系" }],
      children: {
        attached: [
          { id: "a", title: "团队管理", children: { attached: [{ id: "a1", title: "测试管理" }] } },
          { id: "b", title: "工时管理" },
        ],
        detached: [{ id: "float1", title: "浮动主题", position: { x: 10, y: 20 } }],
        summary: [{ id: "sumtopic", title: "概要主题" }],
      },
    },
  },
];

const metadata = { creator: { name: "XMind", version: "12.0" }, activeSheetId: "sheet-1" };
const xmindManifest = { "file-entries": { "content.json": {}, "metadata.json": {} } };
const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");

async function buildFixture(JSZip) {
  const zip = new JSZip();
  zip.file("content.json", JSON.stringify(contentJson, null, 2));
  zip.file("metadata.json", JSON.stringify(metadata));
  zip.file("manifest.json", JSON.stringify(xmindManifest));
  zip.file("Thumbnails/thumbnail.png", png);
  zip.file("resources/attachment.png", png);
  return zip.generateAsync({ type: "arraybuffer" });
}

async function main() {
  // Bundle the modules under test (jszip stays external so the real package is used)
  fs.mkdirSync(outDir, { recursive: true });
  const stub = path.join(outDir, "obsidian-stub.js");
  fs.writeFileSync(stub, 'export function getLanguage() { return "en"; }\n');

  await build({
    entryPoints: [
      path.join(root, "src/xmind/parser.ts"),
      path.join(root, "src/xmind/serializer.ts"),
      path.join(root, "src/xmind/convert.ts"),
    ],
    bundle: true,
    format: "cjs",
    platform: "node",
    outdir: outDir,
    alias: { obsidian: stub },
    external: ["jszip", "mind-elixir"],
    logLevel: "warning",
  });

  const JSZip = require("jszip");
  const { parseXMind } = require(path.join(outDir, "parser.js"));
  const { serializeXMind } = require(path.join(outDir, "serializer.js"));
  const { xmindNodeToMindElixirNode, indexXMindNodes, mindElixirToXMindData } = require(
    path.join(outDir, "convert.js")
  );

  const original = await buildFixture(JSZip);

  // 1. parse
  const parsed = await parseXMind(original);
  const sheet = parsed.sheets[0];

  // 2. mimic the view: model -> editor tree -> edits -> back to model
  const tree = xmindNodeToMindElixirNode(sheet.rootTopic);
  tree.topic = "研发管理系统（改）";
  tree.children[1].topic = "工时与排班";
  tree.children[0].expanded = false;
  tree.children.push({ id: "new1", topic: "新节点", children: [] });

  const previous = indexXMindNodes(sheet.rootTopic);
  const updated = mindElixirToXMindData({ nodeData: tree }, previous);

  // 3. save, reusing the original archive
  const saved = await serializeXMind(
    { sheets: [{ ...sheet, rootTopic: updated.rootTopic }], sourceFormat: parsed.sourceFormat },
    original
  );

  // 4. inspect what was written
  const zip2 = await JSZip.loadAsync(saved);
  const out = JSON.parse(await zip2.file("content.json").async("string"));
  const outSheet = out[0];
  const outRoot = outSheet.rootTopic;
  const nodeA = outRoot.children.attached[0];

  // sheet level
  check("sheet theme preserved", deepEqual(outSheet.theme, contentJson[0].theme));
  check("sheet topicPositioning preserved", outSheet.topicPositioning === "fixed");
  check("sheet structureClass preserved", outSheet.structureClass === "org.xmind.ui.map.unbalanced");
  check("sheet extensions preserved", deepEqual(outSheet.extensions, contentJson[0].extensions));
  check("sheet id/class preserved", outSheet.id === "sheet-1" && outSheet.class === "sheet");

  // topic level
  check("structureClass preserved", outRoot.structureClass === "org.xmind.ui.logic.right");
  check("notes preserved verbatim (plain + realHTML)", deepEqual(outRoot.notes, contentJson[0].rootTopic.notes));
  check("labels preserved", deepEqual(outRoot.labels, ["重要"]));
  check("markers preserved", deepEqual(outRoot.markers, [{ markerId: "priority-1" }]));
  check("href preserved", outRoot.href === "https://example.com");
  check("style preserved", deepEqual(outRoot.style, contentJson[0].rootTopic.style));
  check("topic extensions preserved", deepEqual(outRoot.extensions, contentJson[0].rootTopic.extensions));
  check("image/attachment preserved", deepEqual(outRoot.image, contentJson[0].rootTopic.image));
  check("summaries preserved", deepEqual(outRoot.summaries, contentJson[0].rootTopic.summaries));
  check("boundaries preserved", deepEqual(outRoot.boundaries, contentJson[0].rootTopic.boundaries));
  check("relationships preserved", deepEqual(outRoot.relationships, contentJson[0].rootTopic.relationships));
  check("detached (floating) topics preserved", deepEqual(outRoot.children.detached, contentJson[0].rootTopic.children.detached));
  check("summary topics preserved", deepEqual(outRoot.children.summary, contentJson[0].rootTopic.children.summary));

  // editor-owned fields really changed
  check("root title updated", outRoot.title === "研发管理系统（改）", `-> ${outRoot.title}`);
  check("child title updated", outRoot.children.attached[1].title === "工时与排班");
  check("folded branch written back", nodeA.branch === "folded");
  check("new node present", outRoot.children.attached.length === 3 && outRoot.children.attached[2].title === "新节点");
  check("untouched child keeps its data", outRoot.children.attached[1].id === "b");

  // archive level
  check("Thumbnails entry preserved", !!zip2.file("Thumbnails/thumbnail.png"));
  check("resources attachment preserved", !!zip2.file("resources/attachment.png"));
  check("XMind's own manifest preserved", !!zip2.file("manifest.json"));
  const md = JSON.parse(await zip2.file("metadata.json").async("string"));
  check("metadata merged (unknown keys kept)", md.activeSheetId === "sheet-1");
  check("metadata creator updated", !!md.creator && md.creator.name === "shouyu2008");

  // re-parse
  const reparsed = await parseXMind(saved);
  const rn = reparsed.sheets[0].rootTopic;
  check(
    "re-parse keeps labels/markers/href/notes",
    deepEqual(rn.labels, ["重要"]) &&
      deepEqual(rn.markers, ["priority-1"]) &&
      rn.href === "https://example.com" &&
      !!rn.notes
  );
  check("re-parse keeps folded state", rn.children[0].branch === "folded");

  console.log(results.join("\n"));
  const failed = results.filter((r) => r.startsWith("❌"));
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (failed.length) process.exit(1);
}

main().catch((err) => {
  console.error("test failed:", err);
  process.exit(1);
});
