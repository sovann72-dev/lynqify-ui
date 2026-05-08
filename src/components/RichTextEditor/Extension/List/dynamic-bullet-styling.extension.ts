import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from 'prosemirror-state';

export const DynamicBulletStyling = Extension.create({
  name: 'dynamicBulletStyling',
  addGlobalAttributes() {
    return [
      {
        types: ['listItem'],
        attributes: {
          'data-style': {
            default: null,
            parseHTML: (element) => element.getAttribute('data-style'),
            renderHTML: (attributes) => {
              if (!attributes['data-style']) return {};
              return { 'data-style': attributes['data-style'] };
            },
          },
        },
      },
    ];
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('dynamicBulletStyling'),
        appendTransaction: (transactions, _oldState, newState) => {
          // If the document hasn't changed and it's not the initial state, skip
          if (!transactions.some((tr) => tr.docChanged) && newState.doc.content.size > 0) {
            return null;
          }

          const tr = newState.tr;
          let modified = false;

          newState.doc.descendants((node, pos) => {
            if (node.type.name === 'listItem') {
              let isInsideBulletList = false;
              const $pos = newState.doc.resolve(pos);

              // Check ancestors for bulletList
              for (let depth = $pos.depth; depth >= 0; depth--) {
                if ($pos.node(depth).type.name === 'bulletList') {
                  isInsideBulletList = true;
                  break;
                }
              }

              const targetStyle = isInsideBulletList ? 'line-height: inherit' : null;

              if (node.attrs['data-style'] !== targetStyle) {
                tr.setNodeAttribute(pos, 'data-style', targetStyle);
                modified = true;
              }
            }
          });
          return modified ? tr : null;
        },
      }),
    ];
  },
});
