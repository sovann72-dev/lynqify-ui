import { Editor } from '@tiptap/core';
import type { NodeViewRendererProps } from '@tiptap/core';
import { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { NodeSelection } from '@tiptap/pm/state';
import type { NodeView } from '@tiptap/pm/view';
import type { VideoExtensionOptions } from './types';

/**
 * Encapsulates the complex DOM and event logic for the Video extension's NodeView.
 * This is a 'Deep Module' that hides implementation details of resizing, dragging,
 * and playback management from the main extension definition.
 *
 * Implements the raw ProseMirror NodeView interface rather than the Tiptap helper class
 * to maintain full control over the DOM and avoid unnecessary Tiptap-specific overhead.
 */
export class VideoNodeView implements NodeView {
  dom: HTMLElement;
  media: HTMLVideoElement | HTMLAudioElement | HTMLIFrameElement;
  container: HTMLElement;

  private editor: Editor;
  private node: ProseMirrorNode;
  private getPos: () => number;
  private options: VideoExtensionOptions;
  private sharedDragPlaybackTime: { value: number | null };

  constructor(
    props: NodeViewRendererProps,
    options: VideoExtensionOptions,
    sharedDragPlaybackTime: { value: number | null },
  ) {
    this.node = props.node;
    this.editor = props.editor;
    this.getPos = props.getPos as () => number;
    this.options = options;
    this.sharedDragPlaybackTime = sharedDragPlaybackTime;

    // Create DOM structure
    this.container = document.createElement('div');
    this.container.className = 'video-container';
    this.container.contentEditable = 'false';
    this.container.style.position = 'relative';
    this.dom = this.container;

    const { type, mediaType } = this.node.attrs;
    this.media = document.createElement(
      type === 'embed' ? 'iframe' : mediaType === 'audio' ? 'audio' : 'video',
    ) as any;

    this.setupStyles();
    this.setupMedia();
    this.setupEvents();

    if (mediaType !== 'audio') {
      this.setupDragHandle();
      this.setupResizeHandles();
    }
  }

  private setupStyles() {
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
  }

  private setupMedia() {
    this.syncAttrs(this.node.attrs);
    this.container.appendChild(this.media);

    if (this.node.attrs.type !== 'embed' && this.node.attrs.mediaType === 'video') {
      const videoEl = this.media as HTMLVideoElement;
      videoEl.addEventListener('loadedmetadata', this.onLoadedMetadata);
    }
  }

  private onLoadedMetadata = () => {
    const videoEl = this.media as HTMLVideoElement;
    if (this.sharedDragPlaybackTime.value !== null) {
      videoEl.currentTime = this.sharedDragPlaybackTime.value;
      this.sharedDragPlaybackTime.value = null;
    }

    const pos = this.getPos();
    if (typeof pos === 'number') {
      this.editor.view.dispatch(
        this.editor.state.tr
          .setNodeAttribute(pos, 'videoWidth', videoEl.videoWidth)
          .setNodeAttribute(pos, 'videoHeight', videoEl.videoHeight),
      );

      if (this.options.onVideoResolved) {
        this.options.onVideoResolved({
          videoWidth: videoEl.videoWidth,
          videoHeight: videoEl.videoHeight,
        });
      }
    }
  };

  private setupEvents() {
    this.media.addEventListener('click', (e) => {
      e.preventDefault();
      const pos = this.getPos();
      if (typeof pos === 'number') {
        const { state, view } = this.editor;
        view.dispatch(state.tr.setSelection(NodeSelection.create(state.doc, pos)));
        view.focus();
        if (this.media instanceof HTMLElement) {
          this.media.focus();
        }
      }
    });

    this.media.addEventListener('keydown', (e) => {
      const keyEvent = e as KeyboardEvent;
      if (keyEvent.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        this.togglePlayback();
      }
    });

    this.container.addEventListener('dragstart', this.onDragStart);
    this.container.addEventListener('dragend', this.onDragEnd);
  }

  private togglePlayback() {
    const media = this.media as HTMLVideoElement | HTMLAudioElement;
    if (media.paused) {
      media.play().catch(() => {});
    } else {
      media.pause();
    }
  }

  private onDragStart = (e: DragEvent) => {
    const dragHandle = this.container.querySelector('.video-drag-handle');
    if (dragHandle && !dragHandle.contains(e.target as Element)) {
      e.preventDefault();
      return;
    }

    this.container.classList.add('dragging');
    this.container.style.opacity = '0.6';

    if (this.node.attrs.type !== 'embed' && this.node.attrs.mediaType === 'video') {
      this.sharedDragPlaybackTime.value = (this.media as HTMLVideoElement).currentTime;
    }

    if (e.dataTransfer) {
      const ghost = this.createDragGhost();
      const rect = this.container.getBoundingClientRect();
      const ghostX = rect.width * 0.25 - 6.25;
      const ghostY = 6.25;
      e.dataTransfer.setDragImage(ghost, ghostX, ghostY);

      setTimeout(() => {
        if (document.body.contains(ghost)) {
          document.body.removeChild(ghost);
        }
      }, 0);
    }
  };

  private createDragGhost(): HTMLElement {
    const ghost = this.container.cloneNode(true) as HTMLElement;
    ghost.querySelectorAll('.video-resize-handle').forEach((h: any) => (h.style.display = 'none'));
    const rect = this.container.getBoundingClientRect();
    ghost.style.width = `${rect.width * 0.25}px`;
    ghost.style.height = `${rect.height * 0.25}px`;
    ghost.style.paddingBottom = '0';
    ghost.style.opacity = '0.8';
    ghost.style.position = 'absolute';
    ghost.style.top = '-2000px';
    ghost.style.left = '-2000px';
    ghost.style.zIndex = '-1000';
    ghost.style.pointerEvents = 'none';
    document.body.appendChild(ghost);
    return ghost;
  }

  private onDragEnd = () => {
    this.container.classList.remove('dragging');
    this.container.style.opacity = '';
  };

  private setupDragHandle() {
    const dragHandle = document.createElement('div');
    dragHandle.className = 'video-drag-handle';
    dragHandle.innerHTML = '⋮⋮';
    dragHandle.draggable = true;
    this.container.appendChild(dragHandle);
  }

  private setupResizeHandles() {
    ['nw', 'ne', 'sw', 'se'].forEach((dir) => {
      const handle = document.createElement('div');
      handle.className = `video-resize-handle video-resize-handle-${dir} ${this.options.resizeHandleClass || ''}`;

      if (this.options.resizeHandleStyle) {
        Object.entries(this.options.resizeHandleStyle).forEach(([key, value]) => {
          handle.style.setProperty(key, value);
        });
      }

      this.container.appendChild(handle);
      this.initResize(handle, dir);
    });
  }

  private initResize(handle: HTMLElement, dir: string) {
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startWidth = this.container.offsetWidth;
      let currentWidth = startWidth;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const diffX = moveEvent.clientX - startX;
        let newWidth = dir.includes('e') ? startWidth + diffX : startWidth - diffX;
        newWidth = Math.max(100, Math.min(newWidth, 1200));
        currentWidth = newWidth;
        this.container.style.maxWidth = `${newWidth}px`;
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);

        const pos = this.getPos();
        if (typeof pos === 'number') {
          const videoEl = this.media as HTMLVideoElement;
          const currentTime = videoEl.currentTime;
          this.editor.view.dispatch(
            this.editor.state.tr.setNodeAttribute(pos, 'width', currentWidth),
          );
          setTimeout(() => {
            if (videoEl.currentTime !== currentTime) videoEl.currentTime = currentTime;
          }, 0);
        }
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  }

  private syncStyles(attrs: Record<string, any>) {
    if (attrs.mediaType === 'audio') {
      this.container.style.cssText = 'position: relative;';
      this.media.style.cssText = '';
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
    const isSelected = this.container.classList.contains('ProseMirror-selectednode');

    this.container.style.cssText = `
      position: relative; 
      aspect-ratio: ${ratio}; 
      overflow: hidden; 
      max-width: ${widthValue}; 
      width: 100%; 
      margin: ${attrs.align === 'center' ? '0 auto' : attrs.align === 'right' ? '0 0 0 auto' : '0 auto 0 0'}; 
      transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out; 
      border: 1px solid ${isSelected ? '#3b82f6' : 'transparent'};
    `;
    this.media.style.cssText = `position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;`;

    if (isSelected) {
      if (this.options.resizeBorderStyle) {
        Object.entries(this.options.resizeBorderStyle).forEach(([k, v]) =>
          this.container.style.setProperty(k, v),
        );
      }
      if (this.options.resizeBorderClass)
        this.container.classList.add(this.options.resizeBorderClass);
    } else {
      if (this.options.resizeBorderClass)
        this.container.classList.remove(this.options.resizeBorderClass);
    }
  }

  private syncTracks(subtitles: any[]) {
    Array.from(this.media.querySelectorAll('track')).forEach((t) => t.remove());
    subtitles?.forEach((track) => {
      const trackEl = document.createElement('track');
      trackEl.kind = 'subtitles';
      trackEl.src = track.src;
      trackEl.label = track.label;
      trackEl.srclang = track.srclang;
      this.media.appendChild(trackEl);
    });
  }

  syncAttrs(attrs: Record<string, any>) {
    Object.entries(attrs).forEach(([key, value]) => {
      if (['type', 'mediaType', 'align', 'width', 'subtitles'].includes(key)) return;
      if (value !== null && value !== undefined && value !== false) {
        this.media.setAttribute(key, value === true ? '' : String(value));
      } else {
        this.media.removeAttribute(key);
      }
    });
    this.syncStyles(attrs);
    if (attrs.subtitles) this.syncTracks(attrs.subtitles);
  }

  update(node: ProseMirrorNode): boolean {
    if (node.type.name !== 'video') return false;
    if (
      node.attrs.type !== this.node.attrs.type ||
      node.attrs.mediaType !== this.node.attrs.mediaType
    )
      return false;
    this.node = node;
    this.syncAttrs(node.attrs);
    return true;
  }

  selectNode() {
    this.container.classList.add('ProseMirror-selectednode');
    this.syncStyles(this.node.attrs);
    this.container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (this.media instanceof HTMLElement) {
      this.media.focus();
    }
  }

  deselectNode() {
    this.container.classList.remove('ProseMirror-selectednode');
    this.syncStyles(this.node.attrs);
    if (this.media instanceof HTMLElement) this.media.blur();
  }

  stopEvent(event: Event): boolean {
    if (this.media.contains(event.target as Node)) {
      const type = event.type;
      // Allow drag events to bubble up to ProseMirror so auto-scrolling and drop indicators work correctly
      if (type === 'click' || type === 'keydown') return true;
    }
    return false;
  }

  destroy() {
    if (this.node.attrs.type !== 'embed' && this.node.attrs.mediaType === 'video') {
      this.media.removeEventListener('loadedmetadata', this.onLoadedMetadata);
    }
  }
}
