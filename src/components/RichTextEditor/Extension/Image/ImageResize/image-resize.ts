import { Editor } from '@tiptap/core';
import Image, { type ImageOptions } from '@tiptap/extension-image';
import { Node } from '@tiptap/pm/model';
import { NodeSelection } from '@tiptap/pm/state';

import { ImageNodeView } from './controllers/image-node-view';
import { type ResizeLimits } from './types';
import { IMAGE_RESIZE_EVENT, ResizeHandler } from './utils/resize-handler';
import { StyleManager } from './utils/style-manager';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    imageResize: {
      setResizableImage: (options: {
        src: string;
        alt?: string;
        title?: string;
        width?: number;
        height?: number;
        containerStyle?: string;
      }) => ReturnType;
    };
  }
}

export interface ImageResizeOptions extends ImageOptions {
  inline: boolean;
  minWidth?: number;
  maxWidth?: number;
}

export const ImageResize = Image.extend<ImageResizeOptions>({
  name: 'imageResize',

  addOptions() {
    return {
      ...this.parent?.(),
      inline: false,
      minWidth: undefined,
      maxWidth: undefined,
      allowBase64: false,
    };
  },

  onCreate() {
    const handler = new ResizeHandler(this.editor.view.dom as HTMLElement);
    (this as any).resizeHandler = handler;
    return () => {
      handler.destroy();
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[containerstyle]',
        getAttrs: (element) => {
          const img = (element as HTMLElement).querySelector('img');
          if (!img) return false;
          return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            title: img.getAttribute('title'),
            width: img.getAttribute('width'),
            containerStyle: (element as HTMLElement).getAttribute('containerstyle'),
          };
        },
      },
      {
        tag: 'img[src]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const imgAttrs: Record<string, any> = { ...HTMLAttributes };

    if (HTMLAttributes?.id) {
      imgAttrs['data-id'] = HTMLAttributes.id;
    }

    if (!HTMLAttributes?.wrapperStyle) {
      return ['img', imgAttrs];
    }
    const width = HTMLAttributes?.width ?? this.options.maxWidth ?? 0;
    const inline = this.options.inline;
    const containerStyle =
      HTMLAttributes?.containerStyle ?? StyleManager.getContainerStyle(inline, `${width}px`);
    const wrapperStyle = HTMLAttributes?.wrapperStyle ?? StyleManager.getWrapperStyle(inline);

    return ['div', { style: containerStyle }, ['div', { style: wrapperStyle }, ['img', imgAttrs]]];
  },

  addAttributes() {
    const inline = this.options.inline;
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-id'),
        renderHTML: (attributes: Record<string, any>) => {
          if (!attributes.id) return {};
          return { 'data-id': attributes.id, style: 'margin-block: 10px;' };
        },
      },
      width: {
        renderHTML: (attributes) => {
          if (!attributes.width) return {};
          return { width: attributes.width };
        },
      },
      containerStyle: {
        default: null,
        parseHTML: (element) => {
          const containerStyle = element.getAttribute('containerstyle');
          if (containerStyle) {
            return containerStyle;
          }

          const width = element.getAttribute('width');
          return width
            ? StyleManager.getContainerStyle(inline, `${width}px`)
            : `${element.style.cssText}`;
        },
        renderHTML: (attributes) => {
          if (!attributes.containerStyle) return {};
          return { containerStyle: attributes.containerStyle };
        },
      },
      wrapperStyle: {
        default: StyleManager.getWrapperStyle(inline),
      },
    };
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      if (node.type.name !== 'imageResize') {
        const img = document.createElement('img');
        img.src = node.attrs.src;
        img.alt = node.attrs.alt || '';
        if (node.attrs.width) img.width = node.attrs.width;
        if (node.attrs.height) img.height = node.attrs.height;
        return { dom: img };
      }
      const { inline, minWidth, maxWidth: optionsMaxWidth } = this.options;
      const context = {
        node,
        editor,
        view: editor.view,
        getPos: typeof getPos === 'function' ? getPos : undefined,
      };

      const resizeLimits: ResizeLimits = {
        minWidth,
        maxWidth: optionsMaxWidth ?? (this as any).resizeHandler?.getCurrentMaxWidth(),
      };
      const nodeView = new ImageNodeView(context, inline, resizeLimits, IMAGE_RESIZE_EVENT);

      const initialized = nodeView.initialize();

      initialized.dom.addEventListener('click', (event: MouseEvent) => {
        event.preventDefault();
        const pos = getPos();
        if (pos !== undefined) {
          const { state, view } = editor;
          const tr = state.tr.setSelection(NodeSelection.create(state.doc, pos));
          view.dispatch(tr);
        }
      });
      return initialized;
    };
  },

  addCommands() {
    return {
      ...this.parent?.(),
      setResizableImage:
        (options: { src: string; alt?: string; title?: string; width?: number; height?: number }) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Backspace: () => {
        return handleBackspace(this.editor);
      },
    };
  },
});

const handleBackspace = (editor: Editor): boolean => {
  // Target the selection
  const nodeBetween: Array<Node> = [];
  editor.state.doc.nodesBetween(
    editor.state.selection.$from.pos,
    editor.state.selection.$to.pos,
    (node: Node) => {
      nodeBetween?.push(node);
    },
  );

  // Early guard return if the selection isn't the 'image-resize' node
  // Only handled if there's a single node in between and the node is 'imageResize'
  if (nodeBetween.length !== 1 || nodeBetween.at(0)?.type?.name !== 'imageResize') {
    console.log('trace 1: handled?');
    return false;
  }

  // Delete the selection
  editor.commands.deleteSelection();

  // Remove the image
  return true;
};
