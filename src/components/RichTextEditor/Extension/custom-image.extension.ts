import Image from '@tiptap/extension-image';

/** @deprecated */
export const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...(this.parent?.() || {}),
      id: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-id'),
        renderHTML: (attributes: Record<string, any>) => {
          if (!attributes.id) return {};
          return { 'data-id': attributes.id };
        },
      },
    };
  },
});
