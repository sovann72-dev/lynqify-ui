/**
 * Custom Paragraph Extension: Selectable Indent Spacing
 */

import Paragraph from '@tiptap/extension-paragraph';

export const CustomParagraph = Paragraph.extend({
  // Keep name as 'paragraph' for schema compatibility

  addNodeView() {
    return ({ node }) => {
      const indentLevel = node.attrs.indent || 0;
      const dom = document.createElement('p');
      dom.setAttribute('data-indent', String(indentLevel));

      // Apply padding based on indent level (20px per level)
      if (indentLevel > 0) {
        dom.style.paddingLeft = `${indentLevel * 20}px`;
      }

      // Content goes directly in the paragraph (no spacing span)
      const contentDOM = dom;

      return { dom, contentDOM };
    };
  },

  // Placeholder positioning based on indent level
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0'),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return {
            'data-indent': attributes.indent,
            // CSS custom property for dynamic placeholder offset
            style: `--indent-level: ${attributes.indent};`,
          };
        },
      },
    };
  },
});
