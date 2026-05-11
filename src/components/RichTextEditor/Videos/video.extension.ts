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

/**
 * Tiptap extension for rendering and managing video and audio content.
 * Supports native HTML5 <video> and <audio> tags, as well as <iframe> embeds.
 * Includes logic for visual feedback during drag-and-drop.
 */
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

  atom: true,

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
      subtitles: {
        default: [],
        parseHTML: (element) => {
          const tracks = Array.from(element.querySelectorAll('track'));
          return tracks.map((track) => ({
            src: track.getAttribute('src') || '',
            label: track.getAttribute('label') || '',
            srclang: track.getAttribute('srclang') || '',
          }));
        },
        renderHTML: () => {
          return {}; // Handled manually in renderHTML children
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
    const { type, mediaType, align, width, subtitles, ...rest } = HTMLAttributes;

    if (mediaType === 'audio') {
      return [
        'audio',
        mergeAttributes(this.options.HTMLAttributes, rest),
        ...(subtitles?.map((track: any) => [
          'track',
          {
            kind: 'subtitles',
            src: track.src,
            label: track.label,
            srclang: track.srclang,
          },
        ]) || []),
      ];
    }

    const widthValue = width ? (typeof width === 'number' ? `${width}px` : width) : '100%';
    const wrapperStyle = `position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: ${widthValue}; margin: ${align === 'center' ? '0 auto' : align === 'right' ? '0 0 0 auto' : '0 auto 0 0'}; transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out;`;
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
        ...(subtitles?.map((track: any) => [
          'track',
          {
            kind: 'subtitles',
            src: track.src,
            label: track.label,
            srclang: track.srclang,
          },
        ]) || []),
      ],
    ];
  },

  /**
   * Defines how the video node is rendered in the editor.
   * Includes logic for selection, attribute synchronization, and drag-and-drop shrinking.
   */
  addNodeView() {
    return ({ node, editor, getPos }) => {
      const { type, mediaType } = node.attrs;

      const container = document.createElement('div');
      container.className = 'video-container';
      container.contentEditable = 'false';

      const media = document.createElement(
        type === 'embed' ? 'iframe' : mediaType === 'audio' ? 'audio' : 'video',
      );

      const syncStyles = (attrs: Record<string, any>) => {
        if (attrs.mediaType === 'audio') {
          container.style.cssText = '';
          media.style.cssText = '';
          return;
        }
        const widthValue = attrs.width
          ? typeof attrs.width === 'number'
            ? `${attrs.width}px`
            : attrs.width
          : '100%';
        container.style.cssText = `position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: ${widthValue}; margin: ${attrs.align === 'center' ? '0 auto' : attrs.align === 'right' ? '0 0 0 auto' : '0 auto 0 0'}; transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out;`;
        media.style.cssText = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;
      };

      const syncTracks = (subtitles: any[]) => {
        // Clear existing tracks
        Array.from(media.querySelectorAll('track')).forEach((track) => track.remove());
        // Add new tracks
        subtitles?.forEach((track) => {
          const trackEl = document.createElement('track');
          trackEl.kind = 'subtitles';
          trackEl.src = track.src;
          trackEl.label = track.label;
          trackEl.srclang = track.srclang;
          media.appendChild(trackEl);
        });
      };

      const syncAttrs = (attrs: Record<string, any>) => {
        Object.entries(attrs).forEach(([key, value]) => {
          if (
            key === 'type' ||
            key === 'mediaType' ||
            key === 'align' ||
            key === 'width' ||
            key === 'subtitles'
          )
            return;
          if (value !== null && value !== undefined && value !== false) {
            media.setAttribute(key, value === true ? '' : String(value));
          } else {
            media.removeAttribute(key);
          }
        });
        syncStyles(attrs);
        if (attrs.subtitles) syncTracks(attrs.subtitles);
      };

      syncAttrs(node.attrs);
      container.appendChild(media);

      container.addEventListener('dragstart', () => {
        container.classList.add('dragging');
        container.style.transform = 'scale(0.8)';
        container.style.opacity = '0.6';
      });

      container.addEventListener('dragend', () => {
        container.classList.remove('dragging');
        container.style.transform = '';
        container.style.opacity = '';
      });

      media.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof getPos === 'function') {
          const { state, view } = editor;
          view.dispatch(state.tr.setSelection(NodeSelection.create(state.doc, getPos())));
          view.focus();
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

  addKeyboardShortcuts() {
    return {
      Backspace: () => {
        const { selection } = this.editor.state;
        if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
          return this.editor.commands.deleteSelection();
        }
        return false;
      },
      Delete: () => {
        const { selection } = this.editor.state;
        if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
          return this.editor.commands.deleteSelection();
        }
        return false;
      },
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
        ({ chain, state }) => {
          const { selection } = state;
          if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
            return chain().updateAttributes(this.name, options).run();
          }

          const { from } = selection;
          const node = state.doc.nodeAt(from);
          if (node && node.type.name === this.name) {
            return chain().setNodeSelection(from).updateAttributes(this.name, options).run();
          }

          return chain().updateAttributes(this.name, options).run();
        },
    };
  },
});
