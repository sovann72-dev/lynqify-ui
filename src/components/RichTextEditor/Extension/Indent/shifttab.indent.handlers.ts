import { NodeRange } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';
import { liftTarget } from '@tiptap/pm/transform';

import { isListParent, isList, isTextNode } from './indent.types';
import type { ShortcutHandler } from './indent.types';

/**
 * WHY: When a user highlights across multiple lines or list items,
 * we want to bulk-decrease their indentation level or lift them structurally out of nesting.
 */
export const handleShiftTabMultiNodeSelection: ShortcutHandler = ({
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
    if (isListParent(node.type.name) && (node.attrs.indent ?? 0) > 0) {
      if (!processedListPositions.has(pos)) {
        processedListPositions.add(pos);

        const currentIndent = node.attrs.indent ?? 0;
        tr.setNodeAttribute(pos, 'indent', Math.max(0, currentIndent - 1));
        hasAppliedAnyIndent = true;

        const $start = state.doc.resolve(pos);
        const $end = state.doc.resolve(pos + node.nodeSize);
        const range = new NodeRange($start, $end, $start.depth);
        const target = liftTarget(range);

        if (target != null) {
          tr.lift(range, target);
          hasAppliedAnyIndent = true;
        }
      }
      return false; // Prevent recursing into children of processed nodes
    }

    if (isTextNode(node.type.name) && (node.attrs.indent ?? 0) > 0) {
      const currentIndent = node.attrs.indent ?? 0;
      tr.setNodeAttribute(pos, 'indent', Math.max(0, currentIndent - 1));
      hasAppliedAnyIndent = true;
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
 * WHY: A list item at the outermost structural level (no enclosing parent list) with no visual
 * indent has nothing to reduce. Without this guard, the event falls through to TipTap's List
 * extension which calls liftListItem and ejects the item out of the list entirely.
 */
export const handleShiftTabInTopLevelListItem: ShortcutHandler = ({ $from, selectionIsEmpty }) => {
  if (!selectionIsEmpty) return false;

  let foundList = false;
  let hasParentList = false;
  let enclosingListIndent = 0;

  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (isListParent(node.type.name)) {
      if (!foundList) {
        foundList = true;
        enclosingListIndent = node.attrs?.indent ?? 0;
      } else {
        hasParentList = true;
        break;
      }
    }
  }

  const isInTopLevelList = foundList && !hasParentList;
  if (!isInTopLevelList) return false;

  return enclosingListIndent === 0;
};

/**
 * WHY: An empty trailing paragraph after a list has no indent to reduce, so Shift-Tab
 * falls through all handlers and the browser steals focus. We intercept and move the
 * cursor into the last list item instead, which matches the user's intent of "go back in."
 */
export const handleShiftTabFromEmptyParagraphAfterList: ShortcutHandler = ({
  state,
  view,
  $from,
  currentNode,
  selectionIsEmpty,
}) => {
  if (!selectionIsEmpty) return false;

  const isEmptyParagraph = currentNode.type.name === 'paragraph' && currentNode.content.size === 0;
  if (!isEmptyParagraph) return false;

  const nodePos = $from.before($from.depth);
  const prevNode = state.doc.resolve(nodePos).nodeBefore;
  const isPrecededByList = prevNode != null && isListParent(prevNode.type.name);
  if (!isPrecededByList) return false;

  // WHY: nodePos - 1 is the last position inside the list's closing boundary.
  // TextSelection.near with bias -1 resolves it to the end of the last list item's text content.
  const $endOfList = state.doc.resolve(nodePos - 1);
  const tr = state.tr.setSelection(TextSelection.near($endOfList, -1));
  view.dispatch(tr);
  return true;
};
