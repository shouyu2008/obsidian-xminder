/**
 * Internal representation of an XMind node.
 * Acts as the intermediate layer between XMind format and mind-elixir format.
 */
export interface XMindNode {
  id: string;
  title: string;
  children?: XMindNode[];
  notes?: string;
  labels?: string[];
  /** XMind marker icon IDs */
  markers?: string[];
  /** External hyperlink */
  href?: string;
  /** Whether this branch is folded */
  branch?: "folded";
  /** Background color (hex) */
  style?: {
    background?: string;
    color?: string;
    fontSize?: number;
    fontWeight?: "bold" | "normal";
    fontStyle?: "italic" | "normal";
    border?: string;
  };
  /**
   * The original content.json topic this node was parsed from.
   *
   * XMinder only models a small part of the XMind topic format, so the raw
   * object is kept and used as the base when writing the file back: notes,
   * labels, markers, summaries, boundaries, relationships, attachments, images,
   * extensions and anything else XMind stores survive untouched. Only the
   * fields the editor can actually change (title, children, folded state) are
   * overwritten on save.
   */
  raw?: XMindContentJsonTopic;
}

/**
 * Single sheet (canvas) within an XMind document.
 */
export interface XMindData {
  /** Main root topic */
  rootTopic: XMindNode;
  /** Sheet title */
  title?: string;
  /** Theme name from original file */
  theme?: string;
  /** Original content.json sheet, kept for the same reason as XMindNode.raw */
  rawSheet?: XMindContentJsonSheet;
}

/**
 * Top-level XMind document with multiple sheets.
 */
export interface XMindMultiSheetData {
  sheets: XMindData[];
  /**
   * Which entry the sheets were parsed from. Files parsed from the legacy
   * content.xml are upgraded to content.json on save, in which case the stale
   * content.xml entry is dropped from the archive.
   */
  sourceFormat?: "json" | "xml";
}

/**
 * Raw content.json structure from XMind 8+
 */
export interface XMindContentJsonSheet {
  id?: string;
  class?: string;
  title?: string;
  rootTopic: XMindContentJsonTopic;
  theme?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface XMindContentJsonTopic {
  id?: string;
  class?: string;
  title?: string;
  children?: {
    attached?: XMindContentJsonTopic[];
    [key: string]: unknown;
  };
  notes?: {
    plain?: { content?: string };
    realHTML?: { content?: string };
  };
  labels?: string[];
  markers?: Array<{ markerId: string }>;
  href?: string;
  branch?: string;
  style?: {
    properties?: Record<string, string>;
  };
  [key: string]: unknown;
}

/**
 * mind-elixir node data structure (subset used by this plugin).
 */
export interface MindElixirNodeData {
  id: string;
  topic: string;
  style?: {
    background?: string;
    color?: string;
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    border?: string;
  };
  hyperLink?: string;
  expanded?: boolean;
  tags?: string[];
  icons?: string[];
}

export interface MindElixirData {
  nodeData: MindElixirNodeObj;
  linkData?: Record<string, unknown>;
}

export interface MindElixirNodeObj extends MindElixirNodeData {
  children?: MindElixirNodeObj[];
}
