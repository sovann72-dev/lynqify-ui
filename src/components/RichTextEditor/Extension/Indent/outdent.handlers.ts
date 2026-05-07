import { NodeRange } from '@tiptap/pm/model';
import { liftTarget } from '@tiptap/pm/transform';

import { isListParent, isList, isTextNode } from './indent.types';
import type { ShortcutHandler } from './indent.types';

/**
 * WHY: When a user highlights across multiple lines or list items,
 * we want to bulk-decrease their indentation level or lift them structurally out of nesting.
 */
export const handleOutdentMultiNodeSelection: ShortcutHandler = ({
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
