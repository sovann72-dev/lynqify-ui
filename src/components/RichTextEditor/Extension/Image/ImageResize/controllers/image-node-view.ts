import { CONSTANTS } from '../constants';
import type { ImageElements, ResizeLimits } from '../types';
import { utils } from '../utils';
import { AttributeParser } from '../utils/attribute-parser';
import { clampWidth } from '../utils/clamp-width';
import { PositionController } from './position-controller';
import { ResizeController } from './resize-controller';

interface NodeViewContext {
  node: any;
  editor: any;
  view: any;
  getPos: (() => number) | undefined;
}

// Wrapper for resize limits that can be updated by reference
class ResizeLimitsRef {
  limits: ResizeLimits;

  constructor(limits: ResizeLimits = {}) {
    this.limits = limits;
  }

  update(newLimits: ResizeLimits): void {
    this.limits = { ...this.limits, ...newLimits };
  }

  get(): ResizeLimits {
    return this.limits;
  }
}

interface ImageResizeLimitUpdateEvent extends CustomEvent {
  detail: {
    maxWidth: number;
  };
}

export class ImageNodeView {
  private context: NodeViewContext;
  private elements: ImageElements;
  private inline: boolean;
  private resizeLimitsRef: ResizeLimitsRef;
  private resizeEventName?: string;
  private handleResizeEvent?: (event: Event) => void;

  constructor(
    context: NodeViewContext,
    inline: boolean,
    resizeLimits: ResizeLimits = {},
    resizeEventName?: string,
  ) {
    this.context = context;
    this.inline = inline;
    this.resizeLimitsRef = new ResizeLimitsRef(resizeLimits);
    this.resizeEventName = resizeEventName;
    this.elements = this.createElements();

    if (resizeEventName) {
      this.handleResizeEvent = ((event: Event) => {
        const customEvent = event as ImageResizeLimitUpdateEvent;
        if (customEvent.detail) {
          this.updateResizeLimits({ maxWidth: customEvent.detail.maxWidth });
        }
      }) as EventListener;

      window.addEventListener(resizeEventName, this.handleResizeEvent);
    }
  }

  destroy(): void {
    if (this.resizeEventName && this.handleResizeEvent) {
      window.removeEventListener(this.resizeEventName, this.handleResizeEvent);
    }
  }

  updateResizeLimits(newLimits: ResizeLimits): void {
    this.resizeLimitsRef.update(newLimits);
  }

  private createElements(): ImageElements {
    return {
      wrapper: document.createElement('div'),
      container: document.createElement('div'),
      img: document.createElement('img'),
    };
  }

  private clearContainerBorder = (): void => {
    utils.clearContainerBorder(this.elements.container);
  };

  private dispatchNodeView = (): void => {
    const { view, getPos } = this.context;
    if (typeof getPos === 'function') {
      this.clearContainerBorder();
      const newAttrs = {
        ...this.context.node.attrs,
        width:
          AttributeParser.extractWidthFromStyle(this.elements.container.style.cssText) ??
          this.context.node.attrs.width,
        containerStyle: `${this.elements.container.style.cssText}`,
        wrapperStyle: `${this.elements.wrapper.style.cssText}`,
      };
      view.dispatch(view.state.tr.setNodeMarkup(getPos(), null, newAttrs));
    }
  };

  private removeResizeElements = (): void => {
    utils.removeResizeElements(this.elements.container);
  };

  private setupImageAttributes(): void {
    AttributeParser.parseImageAttributes(this.context.node.attrs, this.elements.img);
  }

  private setupDOMStructure(): void {
    const { wrapperStyle, containerStyle } = this.context.node.attrs;

    this.elements.wrapper.setAttribute('style', wrapperStyle);
    this.elements.wrapper.appendChild(this.elements.container);

    this.elements.container.setAttribute('style', containerStyle);
    this.elements.container.appendChild(this.elements.img);
  }

  /**
   * Applies min/max width limits to the container and image.
   * Enforces configured limits on initial render and when container style is re-applied.
   */
  private applyResizeLimits(): void {
    const limits = this.resizeLimitsRef.get();
    let widthStr = AttributeParser.extractWidthFromStyle(this.elements.container.style.cssText);

    if (widthStr === null) {
      const maxWidth = limits.maxWidth;
      if (!maxWidth) return;
      widthStr = maxWidth.toString();
    }

    const width = Number(widthStr);
    if (Number.isNaN(width)) return;

    const clamped = clampWidth(width, limits);

    const clampedPx = `${clamped}px`;
    this.elements.container.style.width = clampedPx;
    this.elements.img.style.width = clampedPx;
    this.elements.img.setAttribute('width', String(clamped));
  }

  private createPositionController(): void {
    const positionController = new PositionController(
      this.elements,
      this.inline,
      this.dispatchNodeView,
    );
    positionController.createPositionControls();
  }

  private createResizeHandler(): void {
    // eslint-disable-next-line prettier/prettier
    const resizeHandler = new ResizeController(
      this.elements,
      this.dispatchNodeView,
      // eslint-disable-next-line prettier/prettier
      () => this.resizeLimitsRef.get(),
    );

    Array.from({ length: 4 }, (_, index) => {
      const dot = resizeHandler.createResizeHandle(index);
      this.elements.container.appendChild(dot);
    });
  }

  private setupContainerClick(): void {
    this.elements.container.addEventListener('click', () => {
      const isMobile = utils.isMobile();
      isMobile && (document.querySelector('.ProseMirror-focused') as HTMLElement)?.blur();

      this.removeResizeElements();
      this.createPositionController();

      this.elements.container.setAttribute(
        'style',
        `position: relative; border: 1px dashed ${CONSTANTS.COLORS.BORDER}; ${this.context.node.attrs.containerStyle}`,
      );

      this.applyResizeLimits();
      this.createResizeHandler();
    });
  }

  private setupContentClick(): void {
    document.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickInside =
        this.elements.container.contains(target) ||
        target.style.cssText ===
          `width: ${CONSTANTS.ICON_SIZE}; height: ${CONSTANTS.ICON_SIZE}; cursor: pointer;`;

      if (!isClickInside) {
        this.clearContainerBorder();
        this.removeResizeElements();
      }
    });
  }

  initialize(): { dom: HTMLElement; destroy: () => void } {
    this.setupDOMStructure();
    this.setupImageAttributes();
    this.applyResizeLimits();

    const { editable } = this.context.editor.options;
    if (!editable) return { dom: this.elements.container, destroy: () => this.destroy() };

    this.setupContainerClick();
    this.setupContentClick();

    return {
      dom: this.elements.wrapper,
      destroy: () => this.destroy(),
    };
  }
}
