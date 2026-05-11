import { Node, mergeAttributes, nodePasteRule } from '@tiptap/core';
import { NodeSelection, Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { VideoAttributes, VideoExtensionOptions } from './types';
import { VideoNodeView } from './VideoNodeView';

const SHARED_STATE = {
  sharedDragPlaybackTime: null as number | null,
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      setVideo: (options: Partial<VideoAttributes> & { src: string }) => ReturnType;
      updateVideo: (options: Partial<VideoAttributes>) => ReturnType;
    };
  }
}

/**
 * Internal helper to handle file pastes with optional upload hook.
 * Defined outside the Node.create to avoid TypeScript configuration errors
 * and to keep the extension definition clean.
 */
function handleFilePaste(
  view: any,
  file: File,
  mediaType: 'video' | 'audio',
  nodeName: string,
  onUpload?: (file: File) => Promise<string>,
) {
  const localUrl = URL.createObjectURL(file);
  const { state, dispatch } = view;
  const node = state.schema.nodes[nodeName].create({ src: localUrl, mediaType, type: 'hosted' });
  dispatch(state.tr.insert(state.selection.from, node));

  if (onUpload) {
    onUpload(file)
      .then((permanentUrl) => {
        // Find the node by its temporary URL and update it
        view.state.doc.descendants((node: any, pos: number) => {
          if (node.type.name === nodeName && node.attrs.src === localUrl) {
            view.dispatch(view.state.tr.setNodeAttribute(pos, 'src', permanentUrl));
            URL.revokeObjectURL(localUrl);
            return false;
          }
        });
      })
      .catch(console.error);
  }
}

/**
 * Tiptap extension for rendering and managing video and audio content.
 * Follows the 'Deep Module' philosophy by delegating complex DOM logic to VideoNodeView
 * and providing simple hooks (onUpload, onVideoResolved) for advanced behaviors.
 */
export const Video = Node.create<VideoExtensionOptions>({
  name: 'video',
  priority: 110,

  addOptions() {
    return {
      inline: false,
      HTMLAttributes: {},
      resizeHandleClass: '',
      resizeBorderClass: '',
      resizeHandleStyle: {},
      resizeBorderStyle: {},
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
      src: { default: null },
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
      poster: { default: null },
      width: { default: null },
      videoWidth: { default: null },
      videoHeight: { default: null },
      align: { default: 'left' },
      autoplay: {
        default: false,
        parseHTML: (element) => element.hasAttribute('autoplay'),
        renderHTML: (attributes) => (attributes.autoplay ? { autoplay: true } : {}),
      },
      loop: {
        default: false,
        parseHTML: (element) => element.hasAttribute('loop'),
        renderHTML: (attributes) => (attributes.loop ? { loop: true } : {}),
      },
      controls: {
        default: true,
        parseHTML: (element) => element.getAttribute('controls') !== 'false',
        renderHTML: (attributes) =>
          attributes.controls ? { controls: true } : { controls: false },
      },
      muted: {
        default: false,
        parseHTML: (element) => element.hasAttribute('muted'),
        renderHTML: (attributes) => (attributes.muted ? { muted: true } : {}),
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
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'video' }, { tag: 'audio' }, { tag: 'iframe' }];
  },

  renderHTML({ HTMLAttributes }) {
    const { type, mediaType, align, width, subtitles, ...rest } = HTMLAttributes;

    if (mediaType === 'audio') {
      return [
        'audio',
        mergeAttributes(this.options.HTMLAttributes, rest),
        ...(subtitles?.map((track: any) => [
          'track',
          { kind: 'subtitles', src: track.src, label: track.label, srclang: track.srclang },
        ]) || []),
      ];
    }

    const widthValue = width ? (typeof width === 'number' ? `${width}px` : width) : '100%';
    const wrapperStyle = `position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: ${widthValue}; margin: ${align === 'center' ? '0 auto' : align === 'right' ? '0 0 0 auto' : '0 auto 0 0'}; transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out;`;
    const mediaStyle = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;

    return [
      'div',
      { style: wrapperStyle, class: 'video-container' },
      [
        type === 'embed' ? 'iframe' : 'video',
        mergeAttributes(
          this.options.HTMLAttributes,
          type === 'embed'
            ? {
                width: '100%',
                height: '100%',
                frameborder: '0',
                allowfullscreen: 'true',
                style: mediaStyle,
              }
            : { style: mediaStyle },
          rest,
        ),
        ...(subtitles?.map((track: any) => [
          'track',
          { kind: 'subtitles', src: track.src, label: track.label, srclang: track.srclang },
        ]) || []),
      ],
    ];
  },

  addNodeView() {
    return (props) => {
      // Create a reactive wrapper for the shared state to pass into the class
      const sharedPlayback = {
        get value() {
          return SHARED_STATE.sharedDragPlaybackTime;
        },
        set value(v) {
          SHARED_STATE.sharedDragPlaybackTime = v;
        },
      };
      return new VideoNodeView(props, this.options, sharedPlayback);
    };
  },

  addProseMirrorPlugins() {
    const key = new PluginKey('videoDropIndicator');
    return [
      new Plugin({
        key,
        props: {
          handlePaste: (view, event) => {
            const { items } = event.clipboardData || { items: [] as any };
            for (const item of Array.from(items) as DataTransferItem[]) {
              const isVideo = item.type.startsWith('video/');
              const isAudio = item.type.startsWith('audio/');

              if (isVideo || isAudio) {
                const file = item.getAsFile();
                if (file) {
                  handleFilePaste(
                    view,
                    file,
                    isVideo ? 'video' : 'audio',
                    this.name,
                    this.options.onUpload,
                  );
                  return true;
                }
              }
            }
            return false;
          },
          handleDOMEvents: {
            blur: (view) => {
              setTimeout(() => {
                const { state, dispatch } = view;
                const { selection } = state;
                const relatedTarget = document.activeElement;

                if (relatedTarget?.closest('.video-container') || relatedTarget === view.dom)
                  return;

                if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
                  dispatch(state.tr.setSelection(TextSelection.create(state.doc, selection.from)));
                }
              }, 10);
              return false;
            },
            dragover: (view, event) => {
              const pos = view.posAtCoords({
                left: (event as DragEvent).clientX,
                top: (event as DragEvent).clientY,
              });
              if (pos) {
                const $pos = view.state.doc.resolve(pos.pos);
                let targetPos = pos.pos;
                let depth = $pos.depth;
                while (depth > 0 && $pos.node(depth).isInline) depth--;

                if (depth > 0) {
                  const blockStart = $pos.before(depth);
                  const blockEnd = $pos.after(depth);
                  const blockNode = $pos.node(depth);
                  targetPos = pos.pos - blockStart > blockNode.nodeSize / 2 ? blockEnd : blockStart;
                }

                // Only dispatch if the position has actually changed to avoid jank
                const pluginState = key.getState(view.state);
                if (pluginState?.pos !== targetPos) {
                  view.dispatch(view.state.tr.setMeta(key, targetPos));
                }
              }
              return false;
            },
            dragleave: (view) => {
              view.dispatch(view.state.tr.setMeta(key, null));
              return false;
            },
          },
          handleDrop: (view) => {
            view.dispatch(view.state.tr.setMeta(key, null));
            return false;
          },
          decorations: (state) => {
            const pluginState = key.getState(state);
            if (!pluginState || pluginState.pos === null) return DecorationSet.empty;
            const div = document.createElement('div');
            div.className = 'video-drop-indicator-wrapper';
            div.style.cssText = 'height: 0; position: relative; pointer-events: none;';
            const line = document.createElement('div');
            line.className = 'video-drop-indicator';
            line.style.cssText =
              'position: absolute; left: 0; right: 0; height: 2px; background: #3b82f6; transform: translateY(-50%);';
            div.appendChild(line);
            return DecorationSet.create(state.doc, [Decoration.widget(pluginState.pos, div)]);
          },
        },
        state: {
          init: () => ({ pos: null }),
          apply: (tr, value) => {
            const pos = tr.getMeta(key);
            if (pos !== undefined) return { pos };
            return tr.docChanged ? { pos: null } : value;
          },
        },
      }),
    ];
  },

  addKeyboardShortcuts() {
    const isVideoNode = (sel: any) =>
      sel instanceof NodeSelection && sel.node.type.name === this.name;
    const deleteNode = () =>
      isVideoNode(this.editor.state.selection) ? this.editor.commands.deleteSelection() : false;

    return {
      Backspace: deleteNode,
      Delete: deleteNode,
      Tab: () => isVideoNode(this.editor.state.selection),
      ' ': () => {
        const { selection } = this.editor.state;
        if (isVideoNode(selection)) {
          const dom = this.editor.view.nodeDOM(selection.from);
          if (dom instanceof HTMLElement) {
            const media = dom.querySelector('video') || dom.querySelector('audio');
            if (media instanceof HTMLVideoElement || media instanceof HTMLAudioElement) {
              if (media.paused) media.play().catch(() => {});
              else media.pause();
            }
          }
          return true;
        }
        return false;
      },
    };
  },

  addPasteRules() {
    const embedRegex =
      /https?:\/\/(?:www\.)?(?:vimeo\.com\/|youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/g;
    const videoRegex = /(?:https?:\/\/|file:\/\/|\/|[a-zA-Z]:\\).*\.(mp4|webm|ogg)$/gi;
    const audioRegex = /(?:https?:\/\/|file:\/\/|\/|[a-zA-Z]:\\).*\.(mp3|wav)$/gi;

    return [
      nodePasteRule({
        find: embedRegex,
        type: this.type,
        getAttributes: (m) => ({ src: m[0], type: 'embed', mediaType: 'video' }),
      }),
      nodePasteRule({
        find: videoRegex,
        type: this.type,
        getAttributes: (m) => ({ src: m[0], type: 'hosted', mediaType: 'video' }),
      }),
      nodePasteRule({
        find: audioRegex,
        type: this.type,
        getAttributes: (m) => ({ src: m[0], type: 'hosted', mediaType: 'audio' }),
      }),
    ];
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ state, dispatch, commands }) => {
          const { doc, schema, tr } = state;
          const isEmpty =
            doc.childCount === 1 &&
            doc.firstChild?.type.name === 'paragraph' &&
            doc.firstChild.content.size === 0;

          if (isEmpty && dispatch) {
            const nodes = [
              schema.nodes[this.name].create(options),
              schema.nodes.paragraph.create(),
            ];
            dispatch(tr.replaceWith(0, doc.content.size, nodes));
            return true;
          }
          return commands.insertContent({ type: this.name, attrs: options });
        },
      updateVideo:
        (options) =>
        ({ chain, state }) => {
          const { selection } = state;
          const from = selection.from;
          const node = state.doc.nodeAt(from);
          if (node?.type.name === this.name) {
            return chain().setNodeSelection(from).updateAttributes(this.name, options).run();
          }
          return chain().updateAttributes(this.name, options).run();
        },
    };
  },
});
