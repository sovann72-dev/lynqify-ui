import { Plugin, type Transaction } from '@tiptap/pm/state';
import { type CommandProps, Extension } from '@tiptap/react';

import {
  handleBackspaceOutdentAtLineStart,
  handleBackspaceDeleteEmptyIndentedLine,
  handleBackspaceDeleteEmptyParagraphAfterList,
} from './backspace.indent.handlers';
import {
  handleIndentMultiNodeSelection,
  handleIndentList,
  handleIndentTextNode,
} from './indent.handlers';
import {
  type ShortcutContext,
  isListParent,
  isTextNode,
  runChain,
  runIndentChain,
} from './indent.types';
import { handleOutdentMultiNodeSelection } from './outdent.handlers';
import {
  handleShiftTabMultiNodeSelection,
  handleShiftTabFromEmptyParagraphAfterList,
  handleShiftTabInTopLevelListItem,
} from './shifttab.indent.handlers';
import {
  handleTabMultiNodeSelection,
  handleTabSingleNodeTextSelection,
  handleTabInsideListItem,
  handleTabMidTextCursor,
} from './tab.indent.handlers';

type IndentOptions = {
  types: string[];
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
      outdentShiftTab: () => ReturnType;
      increaseIndent: () => ReturnType;
      decreaseIndent: () => ReturnType;
      _handleEnterKeyDown: () => ReturnType;
      _handleSpaceKeyDown: () => ReturnType;
    };
  }
}

/**
 * Builds a ShortcutContext from the current editor state.
 * Resolved once per keypress so every handler in the chain sees the same snapshot.
 */
function buildContext(editor: any): ShortcutContext {
  const { state, view } = editor;
  const { $from, $to, empty: selectionIsEmpty } = state.selection;
  return { editor, state, view, $from, $to, selectionIsEmpty, currentNode: $from.node() };
}

/**
 * Adds Google-Doc-style indentation to paragraphs, headings, and lists.
 *
 * Indentation is stored as a `data-indent` attribute and rendered as
 * `padding-left` on the node. Structural list nesting (sinkListItem / liftListItem)
 * is handled separately by the List extension and is not affected by this attribute.
 */
export const IndentExtension = Extension.create<IndentOptions>({
  name: 'indent',

  addKeyboardShortcuts() {
    return {
      Enter: () => this.editor.commands._handleEnterKeyDown(),

      Tab: () => {
        const context = buildContext(this.editor);
        const handled = runChain(
          [
            handleTabMultiNodeSelection,
            handleTabSingleNodeTextSelection,
            handleTabInsideListItem,
            handleTabMidTextCursor,
          ],
          context,
        );
        return handled || this.editor.commands.indent();
      },

      Backspace: () => {
        const context = buildContext(this.editor);
        return runChain(
          [
            handleBackspaceOutdentAtLineStart,
            handleBackspaceDeleteEmptyIndentedLine,
            handleBackspaceDeleteEmptyParagraphAfterList,
          ],
          context,
        );
      },

      'Shift-Tab': () => {
        const context = buildContext(this.editor);
        const handled = runChain(
          [
            handleShiftTabMultiNodeSelection,
            handleShiftTabFromEmptyParagraphAfterList,
            handleShiftTabInTopLevelListItem,
          ],
          context,
        );
        return handled || this.editor.chain().outdentShiftTab().run();
      },

      Space: () => this.editor.commands._handleSpaceKeyDown(),
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        // WHY: When a paragraph/heading inside a listItem gets an indent attribute (e.g. from a
        // paste or undo), the indent belongs on the parent list node, not the text node inside it.
        // This plugin corrects that automatically on every document change.
        appendTransaction: (transactions, _oldState, newState) => {
          const hasDocChanged = transactions.some((t) => t.docChanged);
          if (!hasDocChanged) return null;

          let tr: Transaction | null = null;

          newState.tr.doc.descendants((node, pos) => {
            const isIndentedTextInsideDocument =
              isTextNode(node.type.name) && (node?.attrs?.indent ?? 0) > 0;
            if (!isIndentedTextInsideDocument) return;

            const resolvedPos = newState.doc.resolve(pos);
            const isDirectChildOfListItem = resolvedPos.parent.type.name === 'listItem';
            if (!isDirectChildOfListItem) return;

            // Walk up to find the enclosing bulletList or orderedList position.
            // WHY: resolvedPos.start(d) gives the first content position inside the node,
            // so we subtract 1 to get the node's own document position.
            let enclosingListPos: number | null = null;
            for (let d = resolvedPos.depth - 1; d > 0; d--) {
              if (isListParent(resolvedPos.node(d).type.name)) {
                enclosingListPos = resolvedPos.start(d) - 1;
                break;
              }
            }

            if (enclosingListPos === null || enclosingListPos < 0) return;

            if (!tr) tr = newState.tr;

            const indentToPromote = node.attrs.indent;
            tr.setNodeAttribute(pos, 'indent', 0); // Clear from text node
            tr.setNodeAttribute(enclosingListPos, 'indent', indentToPromote); // Promote to list
          });

          return tr;
        },
      }),
    ];
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types ?? ['orderedList', 'bulletList', 'paragraph', 'heading'],
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
            renderHTML: (attributes) => {
              if (!attributes?.indent) return {};
              return {
                'data-indent': attributes.indent,
                style: `padding-left: ${attributes.indent * 20}px`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      _handleEnterKeyDown: () => (commands: CommandProps) => {
        const { tr, state, dispatch } = commands;
        const { $from } = state.selection;
        const currentNode = $from.node();

        const isIndentedParagraph =
          currentNode?.type?.name === 'paragraph' && currentNode.attrs.indent;
        if (!isIndentedParagraph) return false;

        const currentIndent = currentNode.attrs.indent;
        tr.split($from.pos);
        tr.setNodeAttribute(tr.selection.$from.before(), 'indent', currentIndent);
        tr.scrollIntoView();
        tr.setMeta('addToHistory', false);
        dispatch?.(tr);
        return true;
      },

      _handleSpaceKeyDown: () => () => false,

      indent: () => (commands: CommandProps) => {
        return runIndentChain(
          [handleIndentMultiNodeSelection, handleIndentList, handleIndentTextNode],
          commands,
        );
      },

      // WHY: `outdent` is used by Backspace. It only reduces indent when the cursor
      // is at the very start of the node, preventing accidental outdenting mid-sentence.
      outdent: () => (commands: CommandProps) => {
        const { state, view, tr, dispatch } = commands;
        const { $from, $to, empty: selectionIsEmpty } = state.selection;
        const context: ShortcutContext = {
          editor: commands.editor,
          state,
          view,
          $from,
          $to,
          selectionIsEmpty,
          currentNode: $from.node(),
        };

        if (handleOutdentMultiNodeSelection(context)) return true;

        const currentNode = $from.node();
        const isIndentedTextNode =
          isTextNode(currentNode.type.name) && currentNode.attrs.indent > 0;
        if (!isIndentedTextNode) return false;

        const isCursorAtLineStart = $from.pos === $from.start();
        if (!isCursorAtLineStart) return false;

        const newIndent = Math.max(0, currentNode.attrs.indent - 1);
        tr.setNodeAttribute($from.before($from.depth), 'indent', newIndent);
        tr.setMeta('addToHistory', false);
        dispatch?.(tr);
        return true;
      },

      // WHY: `outdentShiftTab` is used by Shift+Tab. Unlike `outdent`, it reduces indent
      // regardless of where the cursor is — Shift+Tab is an explicit intent to un-indent.
      outdentShiftTab: () => (commands: CommandProps) => {
        const { state, tr, dispatch } = commands;
        const { $from } = state.selection;
        const currentNode = $from.node();

        const isIndentedTextNode =
          isTextNode(currentNode.type.name) && currentNode.attrs.indent > 0;
        if (!isIndentedTextNode) return false;

        const newIndent = Math.max(0, currentNode.attrs.indent - 1);
        tr.setNodeAttribute($from.before($from.depth), 'indent', newIndent);
        tr.setMeta('addToHistory', false);
        dispatch?.(tr);
        return true;
      },

      increaseIndent:
        () =>
        ({ commands }: CommandProps) => {
          return commands.indent();
        },
      decreaseIndent: () => (commands: CommandProps) => {
        const { state, view } = commands;
        const { $from, $to, empty: selectionIsEmpty } = state.selection;
        const context: ShortcutContext = {
          editor: commands.editor,
          state,
          view,
          $from,
          $to,
          selectionIsEmpty,
          currentNode: $from.node(),
        };
        if (handleOutdentMultiNodeSelection(context)) return true;
        return commands.chain().outdentShiftTab().run();
      },
    };
  },
});
