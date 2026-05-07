import Link from '@tiptap/extension-link';
import { Plugin } from '@tiptap/pm/state';

export const CustomLink = Link.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-note-file-id': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-note-file-id'),
        renderHTML: (attributes) => {
          if (!attributes['data-note-file-id']) return {};
          return { 'data-note-file-id': attributes['data-note-file-id'] };
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction(transactions, oldState, newState) {
          if (!transactions.some((tr) => tr.docChanged)) return null;

          const { selection } = newState;
          if (!selection.empty) return null;

          const { $from } = selection;
          if ($from.parent.type.name !== 'paragraph') return null;
          if ($from.parent.content.size !== 0) return null;

          const pos = $from.before($from.depth);
          const oldFrom = oldState.selection.$from;
          if (oldFrom.depth < 1) return null;
          const oldPos = oldFrom.before(oldFrom.depth);
          if (pos !== oldPos) return null;

          const oldNode = oldState.doc.nodeAt(pos);
          if (!oldNode || oldNode.type.name !== 'paragraph') return null;

          let hadLink = false;
          oldNode.forEach((child) => {
            if (child.marks.some((m) => m.type.name === 'link')) hadLink = true;
          });
          if (!hadLink) return null;

          const tr = newState.tr;
          try {
            tr.join(pos);
          } catch {
            // no previous node to join with — still clear stored marks below
          }
          return tr.setStoredMarks([]);
        },
      }),
    ];
  },
});
