import { type ShortcutHandler, isListParent, isTextNode } from './indent.types';

/**
 * WHY: When the cursor is at the very start of an indented text block,
 * Backspace should visually un-indent the line rather than delete backwards.
 * This mirrors how Google Docs treats Backspace at the start of an indented line.
 */
export const handleBackspaceOutdentAtLineStart: ShortcutHandler = ({
  editor,
  $from,
  currentNode,
}) => {
  const isAtStart = $from.pos === $from.start();
  const hasIndent = currentNode.attrs.indent > 0;
  const isIndentedTextNode = isTextNode(currentNode.type.name) && hasIndent;

  if (isIndentedTextNode && isAtStart) {
    return editor.commands.outdent();
  }

  return false;
};

/**
 * WHY: An empty indented line has no meaningful content to merge with the previous block.
 * Deleting it entirely (rather than joining it) keeps the document structure clean.
 */
export const handleBackspaceDeleteEmptyIndentedLine: ShortcutHandler = ({
  state,
  view,
  $from,
  currentNode,
}) => {
  const isEmpty = currentNode.content.size === 0;
  const hasIndent = currentNode.attrs.indent > 0;
  const isEmptyIndentedTextNode = isTextNode(currentNode.type.name) && hasIndent && isEmpty;

  if (!isEmptyIndentedTextNode) return false;

  const nodePos = $from.before($from.depth);
  const tr = state.tr;
  tr.delete(nodePos, nodePos + currentNode.nodeSize);
  view.dispatch(tr);
  return true;
};

/**
 * WHY: Backspace on an empty unindented paragraph right after a list would normally
 * cause ProseMirror to merge the paragraph into the last list item, which is confusing.
 * We delete the empty paragraph outright to prevent that unwanted merge.
 */
export const handleBackspaceDeleteEmptyParagraphAfterList: ShortcutHandler = ({
  state,
  view,
  $from,
  currentNode,
}) => {
  const isAtStart = $from.pos === $from.start();
  const isEmpty = currentNode.content.size === 0;
  const hasIndent = currentNode.attrs.indent > 0;

  const nodePos = $from.before($from.depth);
  const prevNode = state.doc.resolve(nodePos).nodeBefore;
  const prevNodeIsList = prevNode != null && isListParent(prevNode.type.name);

  const isEmptyUnindentedTextNode =
    isTextNode(currentNode.type.name) && !hasIndent && isEmpty && isAtStart;

  if (isEmptyUnindentedTextNode && prevNodeIsList) {
    const tr = state.tr;
    tr.delete(nodePos, nodePos + currentNode.nodeSize);
    view.dispatch(tr);
    return true;
  }

  return false;
};
