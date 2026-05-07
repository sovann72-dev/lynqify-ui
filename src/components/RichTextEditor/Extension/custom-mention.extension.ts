import { Mention } from '@tiptap/extension-mention';
export const CustomMention = Mention.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      value: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-value'),
        renderHTML: (attributes) => {
          if (!attributes.value) return {};
          return { 'data-value': attributes.value };
        },
      },
    };
  },
  addCommands() {
    return {
      ...this.parent?.(),
      createMention:
        ({ id, label, value }: any) =>
        ({ commands }: any) => {
          return commands.insertContent({
            type: this.name,
            attrs: { id, label, value },
          });
        },
    };
  },
});
