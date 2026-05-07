export const IMAGE_RESIZE_EVENT = 'image-resize-limit-update';

export class ResizeHandler {
  private currentMaxWidth: number | undefined;
  private resizeTimeout: number | undefined;
  private rafId: number | undefined;

  constructor(private editorElement: HTMLElement) {
    this.currentMaxWidth = this.measureContainerWidth();
    window.addEventListener('resize', this.handleResize);
  }

  private measureContainerWidth(): number {
    return this.editorElement.clientWidth;
  }

  private handleResize = () => {
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    this.resizeTimeout = window.setTimeout(() => {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(() => {
        const newMaxWidth = this.measureContainerWidth();
        if (newMaxWidth !== this.currentMaxWidth) {
          this.currentMaxWidth = newMaxWidth;
          const event = new CustomEvent(IMAGE_RESIZE_EVENT, {
            detail: { maxWidth: newMaxWidth },
          });
          window.dispatchEvent(event);
        }
      });
    }, 150);
  };

  getCurrentMaxWidth(): number | undefined {
    return this.currentMaxWidth;
  }

  destroy() {
    window.removeEventListener('resize', this.handleResize);
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}
