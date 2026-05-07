import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from 'prosemirror-state';

// Dynamic bullet styling extension (assigns class based on nesting level)
export const DynamicBulletStyling = Extension.create({
  name: 'dynamicBulletStyling',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('dynamicBulletStyling'),
        appendTransaction: (_transactions, _oldState, newState) => {
          const tr = newState.tr;
          let modified = false;
          newState.doc.descendants((node, pos) => {
            if (node.type.name === 'listItem') {
              let nestingLevel = 0;

              const $pos = newState.doc.resolve(pos);

              for (let depth = $pos.depth; depth > 0; depth--) {
                const nodeAtDepth = $pos.node(depth);
                if (nodeAtDepth.type.name === 'bulletList') {
                  nestingLevel = 1;
                  break;
                }
              }

              if (nestingLevel > 0) {
                tr.setNodeAttribute($pos.pos, '[data-style]', 'line-height: inherit');
                // tr.setDocAttribute('[data-style]', 'line-height: inherit');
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
