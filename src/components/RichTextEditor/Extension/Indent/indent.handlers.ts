import { TextSelection } from '@tiptap/pm/state';
import type { CommandProps } from '@tiptap/react';

import { isListParent, isTextNode } from './indent.types';
import type { IndentHandler } from './indent.types';

/**
 * Multi-node selection handler: bulk-bump indent on all selected nodes.
 * Triggers when >1 indentable node (text or list) exists in the selection range.
 */
export const handleIndentMultiNodeSelection: IndentHandler = (commands: CommandProps) => {
  const { tr, state, dispatch } = commands;
  const { selection } = state;
  const { $from, $to } = selection;

  if (selection.empty) return false;

  // Search for indentable node
  let indentableNodeCount = 0;

  // Traverse for nodes in between the selection
  state.doc.nodesBetween($from.pos, $to.pos, (node: any) => {
    if (isListParent(node.type.name) || isTextNode(node.type.name)) indentableNodeCount++;
  });

  // Early return if can't find the indentable node
  if (indentableNodeCount <= 1) return false;

  // Construct set for processing the to-be indented positions
  const processedPositions = new Set<number>();
  let hasApplied = false;

  // Traverse through again
  state.doc.nodesBetween($from.pos, $to.pos, (node: any, pos: number) => {
    // Target only list/text elements
    const isTarget = isListParent(node.type.name) || isTextNode(node.type.name);
    if (!isTarget || processedPositions.has(pos)) return true;

    processedPositions.add(pos);
    tr.setNodeAttribute(pos, 'indent', (node.attrs?.indent ?? 0) + 1);
    hasApplied = true;
    return false;
  });

  if (hasApplied) {
    tr.setMeta('addToHistory', true);
    dispatch?.(tr);
    return true;
  }

  return false;
};

/**
 * List handler: single-item lists get visual indent bump, multi-item lists get structural sink.
 * Walks up the ancestor tree from cursor to find the nearest enclosing list.
 */
export const handleIndentList: IndentHandler = (commands: CommandProps) => {
  const { tr, state, dispatch } = commands;
  const { selection } = state;
  const { $from } = selection;

  // Walk up the ancestor tree from the cursor to find the nearest enclosing list.
  let enclosingList: any = null;
  let enclosingListItem: any = null;

  for (let depth = $from.depth; depth > 0; depth--) {
    const ancestor = $from.node(depth);
    if (isListParent(ancestor.type.name)) {
      enclosingList = { ...ancestor, pos: $from.before(depth) };
      enclosingListItem = { ...$from.node(depth + 1), pos: $from.before(depth + 1) };
      break;
    }
  }

  if (!enclosingList || !enclosingListItem) return false;

  // WHY: A list with only one item cannot be structurally sunk further (no sibling to nest under).
  // We increase the visual indent attribute instead, which mirrors Google Docs behavior.
  const listHasOnlyOneItem = enclosingList.content?.childCount === 1;
  if (listHasOnlyOneItem && selection instanceof TextSelection) {
    const existingIndent = enclosingList.attrs.indent ?? 0;
    tr.setNodeAttribute(enclosingList.pos, 'indent', existingIndent + 1);
    tr.setMeta('addToHistory', false);
    dispatch?.(tr);
    return true;
  }

  // WHY: For multi-item lists, we structurally sink the list item under its predecessor
  // (standard list nesting). Lists don't require the cursor to be at line start.
  commands
    .chain()
    .focus()
    .sinkListItem('listItem')
    .updateAttributes('bulletList', { indent: 1 })
    .updateAttributes('orderedList', { indent: 1 })
    .run();
  return true;
};

/**
 * Text node handler: bump indent on plain paragraphs and headings (not inside a list).
 * Only triggers on a blinking cursor (TextSelection).
 */
export const handleIndentTextNode: IndentHandler = (commands: CommandProps) => {
  const { tr, state, dispatch } = commands;
  const { selection } = state;
  const { $from } = selection;

  const currentNode = $from.node();
  const isIndentableTextNode =
    isTextNode(currentNode.type.name) && selection instanceof TextSelection;

  if (!isIndentableTextNode) return false;

  const existingIndent = currentNode.attrs.indent ?? 0;
  tr.setNodeAttribute($from.before($from.depth), 'indent', existingIndent + 1);
  tr.setMeta('addToHistory', false);
  dispatch?.(tr);
  return true;
};
