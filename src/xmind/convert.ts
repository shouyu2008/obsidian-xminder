import type { NodeObj } from "mind-elixir";
import type { MindElixirData, XMindData, XMindNode } from "./types";

/**
 * Conversions between the parsed XMind model and mind-elixir's tree.
 *
 * They live outside the view so the whole round trip (parse -> edit -> save) can
 * be exercised without Obsidian. The property that matters here: a node's raw
 * content.json object, and every field the editor cannot change, travel with the
 * node, so opening and saving a file in XMinder never drops what XMind stored.
 */

export function xmindNodeToMindElixirNode(node: XMindNode): NodeObj {
  const meNode: NodeObj = {
    id: node.id,
    topic: node.title,
    children: (node.children || []).map(xmindNodeToMindElixirNode),
  };
  if (node.notes) meNode.note = node.notes;
  if (node.style?.background) {
    meNode.style = { background: node.style.background };
  }
  // Start folded, otherwise the state would be lost when the node is saved back
  if (node.branch === "folded") meNode.expanded = false;
  return meNode;
}

/**
 * Index every node of a sheet by id so the editor tree can be mapped back onto
 * the parsed model without losing anything the editor does not understand.
 */
export function indexXMindNodes(
  node: XMindNode,
  into: Map<string, XMindNode> = new Map()
): Map<string, XMindNode> {
  into.set(node.id, node);
  for (const child of node.children ?? []) indexXMindNodes(child, into);
  return into;
}

export function mindElixirToXMindData(
  data: MindElixirData,
  previous?: Map<string, XMindNode>
): XMindData {
  return {
    rootTopic: mindElixirNodeToXMindNode(data.nodeData, previous),
  };
}

function mindElixirNodeToXMindNode(
  node: NodeObj,
  previous?: Map<string, XMindNode>
): XMindNode {
  // Reuse the parsed node (raw JSON, notes, labels, markers, href, style, ...)
  // and only take over what the editor can actually change.
  const old = previous?.get(node.id);
  const xnode: XMindNode = { ...(old ?? { id: node.id, title: node.topic }) };

  xnode.id = node.id;
  xnode.title = node.topic;
  xnode.children = (node.children || []).map((child) =>
    mindElixirNodeToXMindNode(child, previous)
  );

  // Folding is editor state; a node without children has nothing to fold
  if (xnode.children.length > 0 && node.expanded === false) {
    xnode.branch = "folded";
  } else {
    delete xnode.branch;
  }

  return xnode;
}
