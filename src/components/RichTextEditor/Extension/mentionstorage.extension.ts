import { Extension } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Storage {
    MentionStorage: {
      suggestions: any[];
    };
  }
}

export const MentionStorage = Extension.create({
  name: 'MentionStorage',
  addStorage() {
    return {
      suggestions: [],
    };
  },
});
