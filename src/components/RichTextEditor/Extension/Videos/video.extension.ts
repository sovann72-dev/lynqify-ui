import { Node, mergeAttributes } from '@tiptap/core';
import { NodeSelection, Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type {
  VideoAttributes,
  VideoExtensionOptions,
} from '@/components/RichTextEditor/Extension/Videos/types';

let sharedDragPlaybackTime: number | null = null;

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
      videoWidth: {
        default: null,
      },
      videoHeight: {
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
   * Includes logic for selection, attribute synchronization, and drag-and-drop.
   */
  addNodeView() {
    return ({ node, editor, getPos }) => {
      let currentNode = node;
      const { type, mediaType } = node.attrs;

      const container = document.createElement('div');
      container.className = 'video-container';
      container.contentEditable = 'false';
      container.style.position = 'relative';

      // Inject styles for handles if not already present
      if (!document.getElementById('video-extension-styles')) {
        const style = document.createElement('style');
        style.id = 'video-extension-styles';
        style.innerHTML = `
          .video-resize-handle {
            position: absolute;
            width: 12px;
            height: 12px;
            background: #3b82f6;
            border: 2px solid white;
            border-radius: 2px;
            z-index: 100;
            display: none;
            box-shadow: 0 0 4px rgba(0,0,0,0.2);
          }
          .video-container.ProseMirror-selectednode .video-resize-handle {
            display: block;
          }
          .video-resize-handle-nw { top: -6px; left: -6px; cursor: nw-resize; }
          .video-resize-handle-ne { top: -6px; right: -6px; cursor: ne-resize; }
          .video-resize-handle-sw { bottom: -6px; left: -6px; cursor: sw-resize; }
          .video-resize-handle-se { bottom: -6px; right: -6px; cursor: se-resize; }
          .video-drag-handle {
            position: absolute;
            top: 10px;
            right: 10px;
            width: 30px;
            height: 30px;
            background: rgba(255, 255, 255, 0.8);
            border: 1px solid #ccc;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: grab;
            z-index: 100;
            display: none;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            user-select: none;
          }
          .video-container.ProseMirror-selectednode .video-drag-handle,
          .video-container:hover .video-drag-handle {
            display: flex;
          }

        `;
        document.head.appendChild(style);
      }

      const media = document.createElement(
        type === 'embed' ? 'iframe' : mediaType === 'audio' ? 'audio' : 'video',
      );

      const syncStyles = (attrs: Record<string, any>) => {
        if (attrs.mediaType === 'audio') {
          container.style.cssText = 'position: relative;';
          media.style.cssText = '';
          return;
        }
        const widthValue = attrs.width
          ? typeof attrs.width === 'number'
            ? `${attrs.width}px`
            : attrs.width
          : '100%';

        const ratio =
          attrs.videoWidth && attrs.videoHeight
            ? `${attrs.videoWidth} / ${attrs.videoHeight}`
            : '16 / 9';

        container.style.cssText = `position: relative; aspect-ratio: ${ratio}; overflow: hidden; max-width: ${widthValue}; width: 100%; margin: ${attrs.align === 'center' ? '0 auto' : attrs.align === 'right' ? '0 0 0 auto' : '0 auto 0 0'}; transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out; border: 1px solid transparent;`;
        media.style.cssText = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;

        if (container.classList.contains('ProseMirror-selectednode')) {
          container.style.borderColor = '#3b82f6';

          if (this.options.resizeBorderStyle) {
            Object.entries(this.options.resizeBorderStyle).forEach(([key, value]) => {
              container.style.setProperty(key, value);
            });
          }
          if (this.options.resizeBorderClass) {
            container.classList.add(this.options.resizeBorderClass);
          }
        } else {
          container.style.borderColor = 'transparent';
          if (this.options.resizeBorderClass) {
            container.classList.remove(this.options.resizeBorderClass);
          }
        }
      };

      const syncTracks = (subtitles: any[]) => {
        Array.from(media.querySelectorAll('track')).forEach((track) => track.remove());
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
          if (['type', 'mediaType', 'align', 'width', 'subtitles'].includes(key)) return;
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

      if (type !== 'embed' && mediaType === 'video') {
        const videoEl = media as HTMLVideoElement;
        videoEl.addEventListener('loadedmetadata', () => {
          if (sharedDragPlaybackTime !== null) {
            videoEl.currentTime = sharedDragPlaybackTime;
            sharedDragPlaybackTime = null; // Clear it!
          }
          if (typeof getPos === 'function') {
            const pos = getPos();
            const { doc } = editor.state;
            if (pos !== undefined && pos >= 0 && pos < doc.content.size) {
              const nodeAtPos = doc.nodeAt(pos);
              if (nodeAtPos && nodeAtPos.type.name === 'video') {
                editor.view.dispatch(
                  editor.state.tr
                    .setNodeAttribute(pos, 'videoWidth', videoEl.videoWidth)
                    .setNodeAttribute(pos, 'videoHeight', videoEl.videoHeight),
                );
              }
            }
          }
        });
      }

      // Add Drag Handle
      if (mediaType !== 'audio') {
        const dragHandle = document.createElement('div');
        dragHandle.className = 'video-drag-handle';
        dragHandle.innerHTML = '⋮⋮';
        dragHandle.draggable = true;
        container.appendChild(dragHandle);
      }

      // Add Resize Handles
      if (mediaType !== 'audio') {
        ['nw', 'ne', 'sw', 'se'].forEach((dir) => {
          const handle = document.createElement('div');
          handle.className = `video-resize-handle video-resize-handle-${dir} ${this.options.resizeHandleClass || ''}`;

          if (this.options.resizeHandleStyle) {
            Object.entries(this.options.resizeHandleStyle).forEach(([key, value]) => {
              handle.style.setProperty(key, value);
            });
          }

          container.appendChild(handle);

          handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const startX = e.clientX;
            const startWidth = container.offsetWidth;

            let currentWidth = startWidth;

            const onMouseMove = (moveEvent: MouseEvent) => {
              const diffX = moveEvent.clientX - startX;
              let newWidth = startWidth;

              if (dir.includes('e')) {
                newWidth = startWidth + diffX;
              } else {
                newWidth = startWidth - diffX;
              }

              newWidth = Math.max(100, Math.min(newWidth, 1200));
              currentWidth = newWidth;

              // Update DOM directly to avoid flicker
              container.style.maxWidth = `${newWidth}px`;
            };

            const onMouseUp = () => {
              document.removeEventListener('mousemove', onMouseMove);
              document.removeEventListener('mouseup', onMouseUp);

              if (typeof getPos === 'function') {
                const videoEl = media as HTMLVideoElement;
                const currentTime = videoEl.currentTime;

                editor.view.dispatch(
                  editor.state.tr.setNodeAttribute(getPos(), 'width', currentWidth),
                );

                // Restore playback time if it was reset
                setTimeout(() => {
                  if (videoEl.currentTime !== currentTime) {
                    videoEl.currentTime = currentTime;
                  }
                }, 0);
              }
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
          });
        });
      }

      container.addEventListener('dragstart', (e: DragEvent) => {
        const dragHandle = container.querySelector('.video-drag-handle');
        if (dragHandle) {
          if (!dragHandle.contains(e.target as Element)) {
            e.preventDefault();
            return;
          }
        } else if (media.contains(e.target as Element)) {
          e.preventDefault();
          return;
        }
        container.classList.add('dragging');
        container.style.opacity = '0.6';

        if (type !== 'embed' && mediaType === 'video') {
          sharedDragPlaybackTime = (media as HTMLVideoElement).currentTime;
        }

        if (e.dataTransfer) {
          // Create a scaled clone for the drag ghost image (25%)
          const ghost = container.cloneNode(true) as HTMLElement;
          // Ensure handles are hidden in the ghost
          ghost
            .querySelectorAll('.video-resize-handle')
            .forEach((h: any) => (h.style.display = 'none'));

          const rect = container.getBoundingClientRect();
          ghost.style.width = `${rect.width * 0.25}px`;
          ghost.style.height = `${rect.height * 0.25}px`;
          ghost.style.paddingBottom = '0'; // Remove padding trick for ghost
          ghost.style.opacity = '0.8';
          ghost.style.position = 'absolute';
          ghost.style.top = '-2000px';
          ghost.style.left = '-2000px';
          ghost.style.zIndex = '-1000';
          ghost.style.pointerEvents = 'none';
          document.body.appendChild(ghost);

          // Offset anchored at the top-right drag handle (scaled by 0.25)
          const ghostX = rect.width * 0.25 - 6.25;
          const ghostY = 6.25;
          e.dataTransfer.setDragImage(ghost, ghostX, ghostY);

          setTimeout(() => {
            if (document.body.contains(ghost)) {
              document.body.removeChild(ghost);
            }
          }, 0);
        }
      });

      container.addEventListener('dragend', () => {
        container.classList.remove('dragging');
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

      media.addEventListener('keydown', (e) => {
        const keyEvent = e as KeyboardEvent;
        if (keyEvent.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (type !== 'embed' && mediaType === 'video') {
            const videoEl = media as HTMLVideoElement;
            if (videoEl.paused) {
              videoEl.play().catch(() => {});
            } else {
              videoEl.pause();
            }
          } else if (mediaType === 'audio') {
            const audioEl = media as HTMLAudioElement;
            if (audioEl.paused) {
              audioEl.play().catch(() => {});
            } else {
              audioEl.pause();
            }
          }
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
          currentNode = updatedNode;
          syncAttrs(updatedNode.attrs);
          return true;
        },
        selectNode: () => {
          container.classList.add('ProseMirror-selectednode');
          syncStyles(currentNode.attrs);
          container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        },
        deselectNode: () => {
          container.classList.remove('ProseMirror-selectednode');
          syncStyles(currentNode.attrs);
        },
        stopEvent: (event) => {
          if (media.contains(event.target as unknown as globalThis.Node)) {
            if (event.type.startsWith('drag')) {
              return true;
            }
            if (event.type === 'click') {
              return true;
            }
            if (event.type === 'keydown') {
              return true;
            }
          }
          return false;
        },
      };
    };
  },

  addProseMirrorPlugins() {
    const key = new PluginKey('videoDropIndicator');
    return [
      new Plugin<any>({
        key,
        state: {
          init() {
            return { pos: null };
          },
          apply(tr, value) {
            const pos = tr.getMeta(key);
            if (pos !== undefined) {
              return { pos };
            }
            if (tr.docChanged) {
              return { pos: null };
            }
            return value;
          },
        },
        props: {
          handleDOMEvents: {
            dragover(view, event) {
              const pos = view.posAtCoords({
                left: (event as DragEvent).clientX,
                top: (event as DragEvent).clientY,
              });
              if (pos) {
                const $pos = view.state.doc.resolve(pos.pos);
                let targetPos = pos.pos;

                // Find the block depth
                let depth = $pos.depth;
                while (depth > 0 && $pos.node(depth).isInline) {
                  depth--;
                }

                if (depth > 0) {
                  const blockStart = $pos.before(depth);
                  const blockEnd = $pos.after(depth);
                  const blockNode = $pos.node(depth);

                  const relativePos = pos.pos - blockStart;
                  if (relativePos > blockNode.nodeSize / 2) {
                    targetPos = blockEnd;
                  } else {
                    targetPos = blockStart;
                  }
                }

                view.dispatch(view.state.tr.setMeta(key, targetPos));
              }
              return false;
            },
            dragleave(view) {
              view.dispatch(view.state.tr.setMeta(key, null));
              return false;
            },
          },
          handleDrop(view) {
            view.dispatch(view.state.tr.setMeta(key, null));
            return false;
          },
          decorations(state) {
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
      }),
    ];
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
      Tab: () => {
        const { selection } = this.editor.state;
        if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
          return true; // Prevent default Tab behavior when video is focused
        }
        return false;
      },
      ' ': () => {
        const { selection } = this.editor.state;
        if (selection instanceof NodeSelection && selection.node.type.name === this.name) {
          const dom = this.editor.view.nodeDOM(selection.from);
          if (dom instanceof HTMLElement) {
            const mediaEl = dom.querySelector('video') || dom.querySelector('audio');
            if (mediaEl) {
              if (mediaEl.paused) {
                mediaEl.play().catch(() => {});
              } else {
                mediaEl.pause();
              }
            }
          }
          return true; // Prevent removal on Space
        }
        return false;
      },
    };
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ state, dispatch, commands }) => {
          const { doc, tr, schema } = state;
          const isEmpty =
            doc.childCount === 1 &&
            doc.firstChild?.type.name === 'paragraph' &&
            doc.firstChild.content.size === 0;

          if (isEmpty && dispatch) {
            const videoNode = schema.nodes[this.name].create(options);
            const pNode = schema.nodes.paragraph.create();

            tr.replaceWith(0, doc.content.size, [videoNode, pNode]);
            dispatch(tr);
            return true;
          }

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
