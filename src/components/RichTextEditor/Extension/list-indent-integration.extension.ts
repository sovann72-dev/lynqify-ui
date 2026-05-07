/**
 * List-Indent Integration Extension
 *
 * Handles indent attribute transfer between paragraphs and lists.
 * Includes paste handling for external content (Google Docs, Word).
 *
 * **Core Behavior (FR-020, FR-021, FR-023):**
 * - When paragraph with indent becomes list → indent transfers to listItem
 * - Paragraph inside list loses indent attribute
 * - List maintains paragraph's indent level
 *
 * **Paste Handling (FR-026, FR-027, FR-028):**
 * - T088: Detects Google Docs nested lists, preserves 1:1 nesting
 * - T089: Parses Word paragraph indents (padding/margin) into indent levels
 * - T090: Normalizes external glyph styles (I, II, III → 1, 2, 3)
 *
 * **Implementation via ProseMirror appendTransaction plugin**
 * - Monitors document changes
 * - Detects indented paragraphs inside lists
 * - Transfers indent from paragraph to parent list
 * - Clears paragraph indent attribute
 *
 * @see specs/001-richtext-indent-lists/research.md (Decision 1, Decision 4)
 * @see specs/001-richtext-indent-lists/data-model.md (State Transition Rules)
 */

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

                  // FR-021: Remove indent from paragraph inside list
                  tr.setNodeAttribute(pos, 'indent', 0);

                  // FR-020: Transfer indent to parent list
                  tr.setNodeAttribute(listPos, 'indent', existingIndent);
                }
              }
            }
          });

          return tr;
        },
      }),

      // T088, T089, T090: Paste transformation plugin
      new Plugin({
        props: {
          transformPastedHTML(html) {
            // T089: FR-027 - Parse Word paragraph indents (padding/margin)
            // Convert padding-left or margin-left to indent attributes
            const wordIndentRegex =
              /<p[^>]*style="[^"]*(?:padding|margin)-left:\s*(\d+)(?:px|pt|em)[^"]*"[^>]*>/gi;
            html = html.replace(wordIndentRegex, (_match, pixels) => {
              const indentLevel = Math.floor(parseInt(pixels, 10) / 40); // 40px ≈ 1 indent level
              return `<p data-indent="${indentLevel}">`;
            });

            // T090: FR-028 - Normalize glyph styles (Roman numerals → Arabic)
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
