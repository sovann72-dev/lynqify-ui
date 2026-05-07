import { type ShortcutHandler, isListParent, isList, isTextNode } from './indent.types';

/**
 * WHY: When a user highlights across multiple lines or list items,
 * we want to bulk-increase their indentation level as a group.
 */
export const handleTabMultiNodeSelection: ShortcutHandler = ({
  state,
  view,
  $from,
  $to,
  selectionIsEmpty,
}) => {
  if (selectionIsEmpty) return false;

  let selectedIndentableNodesCount = 0;
  state.doc.nodesBetween($from.pos, $to.pos, (node: any) => {
    if (isList(node.type.name) || isTextNode(node.type.name)) {
      selectedIndentableNodesCount++;
    }
  });

  const isMultiNodeSelection = selectedIndentableNodesCount > 1;
  if (!isMultiNodeSelection) return false;

  const { tr, doc } = state;
  let hasAppliedAnyIndent = false;
  const processedListPositions = new Set<number>();

  doc.nodesBetween($from.pos, $to.pos, (node: any, pos: number) => {
    const isTargetNode = isListParent(node.type.name) || isTextNode(node.type.name);

    if (isTargetNode && !processedListPositions.has(pos)) {
      processedListPositions.add(pos);
      const currentIndent = node.attrs.indent ?? 0;
      tr.setNodeAttribute(pos, 'indent', currentIndent + 1);
      hasAppliedAnyIndent = true;
      return false; // Prevent recursing into children of processed nodes
    }
    return true;
  });

  if (hasAppliedAnyIndent) {
    tr.setMeta('addToHistory', true);
    view.dispatch(tr);
    return true;
  }

  return false;
};

/**
 * WHY: If a user has highlighted a specific word or phrase inside a single text line,
 * pressing Tab shouldn't move the entire line layout. It should just overwrite the text with a \t.
 */
export const handleTabSingleNodeTextSelection: ShortcutHandler = ({
  state,
  view,
  $from,
  selectionIsEmpty,
}) => {
  if (selectionIsEmpty) return false;

  // WHY: A selection inside a list item should indent the list, not insert a literal tab.
  const isInsideList = $from.path.some((entry: any) => entry?.type?.name === 'listItem');
  if (isInsideList) return false;

  view.dispatch(state.tr.insertText('\t'));
  return true;
};

/**
 * WHY: If the user is currently typing inside a List Item but they haven't highlighted anything,
 * let the List extension handle indenting structurally.
 */
export const handleTabInsideListItem: ShortcutHandler = ({ editor, currentNode, $from }) => {
  const isLineEmpty = currentNode.content.size === 0;
  const parentNode = $from.node($from.depth - 1);
  const isInsideListItem = parentNode && isList(parentNode.type.name);

  if (isInsideListItem && !isLineEmpty) {
    editor.chain().focus().indent().focus().run();
    return true;
  }

  return false;
};

/**
 * WHY: If the cursor is right in the middle of a sentence, inject a literal Tab character.
 * We only block-indent the whole line if the cursor is at the very beginning.
 */
export const handleTabMidTextCursor: ShortcutHandler = ({ state, view, $from, currentNode }) => {
  const isCursorAtStart = $from.pos === $from.start();
  const isLineEmpty = currentNode.content.size === 0;

  if (!isCursorAtStart && !isLineEmpty) {
    view.dispatch(state.tr.insertText('\t'));
    return true;
  }

  return false;
};
