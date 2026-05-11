import { Node, mergeAttributes } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import type {
  VideoAttributes,
  VideoExtensionOptions,
} from '@/components/RichTextEditor/Videos/types';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      /**
       * Inserts a new video or audio node into the document at the current selection.
       */
      setVideo: (options: Partial<VideoAttributes> & { src: string }) => ReturnType;

      /**
       * Updates the attributes (e.g., toggling autoplay, changing width) of the currently selected video node.
       */
      updateVideo: (options: Partial<VideoAttributes>) => ReturnType;
    };
  }
}

export const Video = Node.create<VideoExtensionOptions>({
  name: 'video',

  addOptions() {
    return {
      inline: false,
      HTMLAttributes: {},
    };
  },

  group() {
    return this.options.inline ? 'inline' : 'block';
  },

  inline() {
    return this.options.inline;
  },

  selectable: true,

  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      type: {
        default: 'hosted',
        parseHTML: (element) =>
          element.getAttribute('type') || (element.tagName === 'IFRAME' ? 'embed' : 'hosted'),
      },
      mediaType: {
        default: 'video',
        parseHTML: (element) =>
          element.getAttribute('mediaType') || (element.tagName === 'AUDIO' ? 'audio' : 'video'),
      },
      poster: {
        default: null,
      },
      width: {
        default: null,
      },
      align: {
        default: 'center',
      },
      autoplay: {
        default: false,
        parseHTML: (element) => element.hasAttribute('autoplay'),
        renderHTML: (attributes) => {
          if (!attributes.autoplay) return {};
          return { autoplay: true };
        },
      },
      loop: {
        default: false,
        parseHTML: (element) => element.hasAttribute('loop'),
        renderHTML: (attributes) => {
          if (!attributes.loop) return {};
          return { loop: true };
        },
      },
      controls: {
        default: true,
        parseHTML: (element) => element.getAttribute('controls') !== 'false',
        renderHTML: (attributes) => {
          if (!attributes.controls) return { controls: false };
          return { controls: true };
        },
      },
      muted: {
        default: false,
        parseHTML: (element) => element.hasAttribute('muted'),
        renderHTML: (attributes) => {
          if (!attributes.muted) return {};
          return { muted: true };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'video',
      },
      {
        tag: 'audio',
      },
      {
        tag: 'iframe',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { type, mediaType, align, width, ...rest } = HTMLAttributes;

    if (mediaType === 'audio') {
      return ['audio', mergeAttributes(this.options.HTMLAttributes, rest)];
    }

    const wrapperStyle = `position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: ${width || '100%'}; margin: ${align === 'center' ? '0 auto' : align === 'right' ? '0 0 0 auto' : '0 auto 0 0'};`;
    const mediaStyle = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;

    if (type === 'embed') {
      return [
        'div',
        { style: wrapperStyle, class: 'video-container' },
        [
          'iframe',
          mergeAttributes(
            this.options.HTMLAttributes,
            {
              width: '100%',
              height: '100%',
              frameborder: '0',
              allowfullscreen: 'true',
              style: mediaStyle,
            },
            rest,
          ),
        ],
      ];
    }

    return [
      'div',
      { style: wrapperStyle, class: 'video-container' },
      [
        'video',
        mergeAttributes(
          this.options.HTMLAttributes,
          {
            style: mediaStyle,
          },
          rest,
        ),
      ],
    ];
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      const { type, mediaType } = node.attrs;

      const container = document.createElement('div');
      container.className = 'video-container';

      const media = document.createElement(
        type === 'embed' ? 'iframe' : mediaType === 'audio' ? 'audio' : 'video',
      );

      const syncStyles = (attrs: Record<string, any>) => {
        if (attrs.mediaType === 'audio') {
          container.style.cssText = '';
          media.style.cssText = '';
          return;
        }
        container.style.cssText = `position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: ${attrs.width || '100%'}; margin: ${attrs.align === 'center' ? '0 auto' : attrs.align === 'right' ? '0 0 0 auto' : '0 auto 0 0'};`;
        media.style.cssText = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;
      };

      const syncAttrs = (attrs: Record<string, any>) => {
        Object.entries(attrs).forEach(([key, value]) => {
          if (key === 'type' || key === 'mediaType' || key === 'align' || key === 'width') return;
          if (value !== null && value !== undefined && value !== false) {
            media.setAttribute(key, value === true ? '' : String(value));
          } else {
            media.removeAttribute(key);
          }
        });
        syncStyles(attrs);
      };

      syncAttrs(node.attrs);
      container.appendChild(media);

      media.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof getPos === 'function') {
          const { state, view } = editor;
          view.dispatch(state.tr.setSelection(NodeSelection.create(state.doc, getPos())));
        }
      });

      return {
        dom: container,
        update: (updatedNode) => {
          if (updatedNode.type.name !== this.name) return false;
          if (
            updatedNode.attrs.type !== node.attrs.type ||
            updatedNode.attrs.mediaType !== node.attrs.mediaType
          ) {
            return false;
          }
          syncAttrs(updatedNode.attrs);
          return true;
        },
      };
    };
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
      updateVideo:
        (options) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, options);
        },
    };
  },
});
