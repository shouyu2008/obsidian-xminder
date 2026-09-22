import JSZip from "jszip";
import type { XMindMultiSheetData, XMindNode, XMindContentJsonTopic } from "./types";
import { i18n } from "../i18n";
import manifest from "../../manifest.json";

/**
 * Serialize XMindMultiSheetData back to a .xmind file (ArrayBuffer).
 *
 * Always writes content.json (XMind 8+ format), built from the original raw
 * JSON of each sheet/topic so that everything XMinder does not model - notes,
 * labels, markers, relationships, boundaries, summaries, attachments, images,
 * extensions, floating (detached) topics, sheet theme and structure - is
 * carried over verbatim. Only the fields the editor can change (title,
 * children, folded state) are overwritten.
 *
 * When the original archive is passed in, its other entries (thumbnails,
 * revisions, attachments, XMind's own manifest, ...) are preserved as well, and
 * the existing metadata.json is merged instead of being replaced.
 */
export async function serializeXMind(
  data: XMindMultiSheetData,
  original?: ArrayBuffer
): Promise<ArrayBuffer> {
  const zip = original ? await JSZip.loadAsync(original) : new JSZip();

  zip.file("content.json", JSON.stringify(buildContentJson(data), null, 2));
  zip.file("metadata.json", JSON.stringify(await mergeMetadata(zip)));

  // Legacy files are upgraded to content.json on save; keeping the stale
  // content.xml next to it would leave the archive ambiguous.
  if (data.sourceFormat === "xml") {
    zip.remove("content.xml");
  }

  return zip.generateAsync({
    type: "arraybuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}

// ---------------------------------------------------------------------------
// metadata.json
// ---------------------------------------------------------------------------

async function mergeMetadata(zip: JSZip): Promise<Record<string, unknown>> {
  let metadata: Record<string, unknown> = {};
  const existing = zip.file("metadata.json");
  if (existing) {
    try {
      metadata = JSON.parse(await existing.async("string")) as Record<string, unknown>;
    } catch {
      metadata = {};
    }
  }

  const creator = (metadata.creator ?? {}) as Record<string, unknown>;
  metadata.creator = {
    ...creator,
    name: manifest.author || "shouyu2008",
    version: manifest.version,
  };

  return metadata;
}

// ---------------------------------------------------------------------------
// content.json
// ---------------------------------------------------------------------------

function buildContentJson(data: XMindMultiSheetData): Record<string, unknown>[] {
  const t = i18n.t();

  return data.sheets.map((sheet, i) => {
    // Start from the sheet as it was read, so theme/structure/extensions survive
    const json: Record<string, unknown> = { ...(sheet.rawSheet ?? {}) };
    json.id = json.id ?? generateId();
    json.class = json.class ?? "sheet";
    json.title = sheet.title ?? json.title ?? `${t.defaults.canvas} ${i + 1}`;
    json.rootTopic = mapNodeToJsonTopic(sheet.rootTopic);
    return json;
  });
}

function mapNodeToJsonTopic(node: XMindNode): XMindContentJsonTopic {
  // Start from the topic as it was read; only editor-owned fields are rewritten
  const topic: XMindContentJsonTopic = { ...(node.raw ?? {}) };
  topic.id = node.id;
  topic.title = node.title;
  topic.class = topic.class ?? "topic";

  const children = node.children ?? [];
  const rawChildren: Record<string, unknown> = { ...(topic.children ?? {}) };

  if (children.length > 0) {
    topic.children = { ...rawChildren, attached: children.map(mapNodeToJsonTopic) };
  } else {
    // Keep detached topics and anything else stored alongside "attached", but
    // drop the now-empty child list.
    delete rawChildren.attached;
    if (Object.keys(rawChildren).length > 0) {
      topic.children = rawChildren;
    } else {
      delete topic.children;
    }
  }

  // Folded state is editable in the UI, so it comes from the model
  if (node.branch === "folded") {
    topic.branch = "folded";
  } else {
    delete topic.branch;
  }

  return topic;
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}
