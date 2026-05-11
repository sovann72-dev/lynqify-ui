import BulletList from '@tiptap/extension-bullet-list';
import ListItem from '@tiptap/extension-list-item';
import OrderedList from '@tiptap/extension-ordered-list';

export const CustomBulletList = BulletList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0,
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

      dom.style.paddingLeft = `${20 + indentLevel * 20}px`;

      const contentDOM = dom;
      return { dom, contentDOM };
    };
  },
});

export const CustomOrderedList = OrderedList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0,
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

      dom.style.paddingLeft = `${20 + indentLevel * 20}px`;

      const contentDOM = dom;
      return { dom, contentDOM };
    };
  },
});

export const CustomListItem = ListItem.extend({
  content: 'block+',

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
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return { 'data-indent': attributes.indent };
        },
      },
    };
  },
});
