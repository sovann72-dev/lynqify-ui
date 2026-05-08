import { Extension } from '@tiptap/core';
import { Plugin, Transaction } from '@tiptap/pm/state';

const isListParent = (name: string) => name === 'bulletList' || name === 'orderedList';
const isTextNode = (name: string) => name === 'paragraph' || name === 'heading';

export const ListIndentIntegration = Extension.create({
  name: 'listIndentIntegration',

  addProseMirrorPlugins() {
    return [
      // Indent attribute transfer plugin
      new Plugin({
        appendTransaction: (transactions, _oldState, newState) => {
          // Only process if document changed
          if (!transactions.find((t) => t.docChanged)) {
            return null;
          }

          let tr: Transaction | null = null;

          // Scan document for indented paragraphs inside list items
          newState.doc.descendants((node, pos) => {
            // Find indented text nodes (paragraph/heading)
            if (isTextNode(node.type.name) && (node?.attrs?.indent ?? 0) > 0) {
              const resolvedPos = newState.doc.resolve(pos);
              const parent = resolvedPos.parent;

              // If paragraph is inside a list item, transfer indent
              if (parent.type.name === 'listItem') {
                // Find the bulletList/orderedList ancestor
                let listPos = null;
                for (let d = resolvedPos.depth - 1; d > 0; d--) {
                  const ancestorNode = resolvedPos.node(d);
                  if (isListParent(ancestorNode.type.name)) {
                    // Get position of list node
                    listPos = resolvedPos.start(d) - 1;
                    break;
                  }
                }

                if (listPos !== null && listPos >= 0) {
                  // Create transaction if needed
                  if (!tr) {
                    tr = newState.tr;
                  }

                  const existingIndent = node.attrs.indent;

                  // Remove indent from paragraph inside list
                  tr.setNodeAttribute(pos, 'indent', 0);

                  // Transfer indent to parent list
                  tr.setNodeAttribute(listPos, 'indent', existingIndent);
                }
              }
            }
          });

          return tr;
        },
      }),

      new Plugin({
        props: {
          transformPastedHTML(html) {
            // Convert padding-left or margin-left to indent attributes
            const wordIndentRegex =
              /<p[^>]*style="[^"]*(?:padding|margin)-left:\s*(\d+)(?:px|pt|em)[^"]*"[^>]*>/gi;
            html = html.replace(wordIndentRegex, (_match, pixels) => {
              const indentLevel = Math.floor(parseInt(pixels, 10) / 40); // 40px ≈ 1 indent level
              return `<p data-indent="${indentLevel}">`;
            });

            // Convert list-style-type attributes to default (1, 2, 3)
            const romanStyleRegex =
              /<ol[^>]*style="[^"]*list-style-type:\s*(upper-roman|lower-roman|upper-alpha|lower-alpha)[^"]*"[^>]*>/gi;
            html = html.replace(romanStyleRegex, () => {
              // Remove the style attribute, defaulting to standard 1, 2, 3
              return '<ol>';
            });

            // Normalize list-style-type in li elements as well
            const liStyleRegex = /<li[^>]*style="[^"]*list-style-type:\s*[^;"\s]+[^"]*"[^>]*>/gi;
            html = html.replace(liStyleRegex, (match) => {
              // Strip list-style-type from li elements
              return match.replace(/list-style-type:\s*[^;"\s]+;?/gi, '');
            });

            return html;
          },
        },
      }),
    ];
  },
});
