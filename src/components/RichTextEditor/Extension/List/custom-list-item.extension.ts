/**
 * Custom List Extensions: Indent Attribute Support
 *
 * Extends TipTap list nodes (BulletList, OrderedList, ListItem) with indent attributes.
 *
 * Per FR-020: ListItem receives transferred indent from paragraph
 * Per FR-021: Paragraph children inside lists must NOT have indent
 * Per FR-022: List-level indent separate from item indent
 * Per FR-030: Backward compatibility via attribute defaults
 *
 * @see specs/001-richtext-indent-lists/data-model.md
 */

import BulletList from '@tiptap/extension-bullet-list';
import ListItem from '@tiptap/extension-list-item';
import OrderedList from '@tiptap/extension-ordered-list';

// CONVENTION - T009: Extend BulletList with indent attribute (FR-022)
export const CustomBulletList = BulletList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0, // Backward compatibility (FR-030)
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return { 'data-indent': attributes.indent };
        },
      },
    };
  },

  addNodeView() {
    return ({ node }) => {
      const indentLevel = node.attrs.indent || 0;
      const dom = document.createElement('ul');
      dom.setAttribute('data-indent', String(indentLevel));

      // Apply padding based on indent level (20px per level)
      if (indentLevel > 0) {
        dom.style.paddingLeft = `${indentLevel * 20}px`;
      }

      const contentDOM = dom;
      return { dom, contentDOM };
    };
  },
});

// CONVENTION - T010: Extend OrderedList with indent attribute (FR-022)
export const CustomOrderedList = OrderedList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0, // Backward compatibility (FR-030)
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return { 'data-indent': attributes.indent };
        },
      },
    };
  },

  addNodeView() {
    return ({ node }) => {
      const indentLevel = node.attrs.indent || 0;
      const dom = document.createElement('ol');
      dom.setAttribute('data-indent', String(indentLevel));

      // Apply padding based on indent level (20px per level)
      if (indentLevel > 0) {
        dom.style.paddingLeft = `${indentLevel * 20}px`;
      }

      const contentDOM = dom;
      return { dom, contentDOM };
    };
  },
});

// CONVENTION - T011: Extend ListItem with indent attribute (FR-020, FR-021)
export const CustomListItem = ListItem.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      class: {
        default: null,
        parseHTML: (element: any) => element.getAttribute('class'),
        renderHTML: (attributes: any) => {
          if (!attributes.class) return {};
          return { class: attributes.class, ...attributes };
        },
      },
      indent: {
        default: 0, // Backward compatibility (FR-030)
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return { 'data-indent': attributes.indent };
        },
      },
    };
  },
});
