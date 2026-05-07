import { Editor } from '@tiptap/react';

export interface BatchImage {
  id: string;
  src: string;
  alt?: string;
  title?: string;
}

export interface BatchSegmentImagesOptions {
  initialImageRegistry?: Map<string, BatchImage[]>;
  maxImageAmount?: number;
  height?: number;
  onAdd?: (params: {
    position: 'last';
    batchId: string;
    currentImages: BatchImage[];
    getPos: () => number | undefined;
    editor: Editor;
  }) => void;
  onRemove?: (params: {
    index: number;
    imageId: string;
    batchId: string;
    getPos: () => number | undefined;
    editor: Editor;
  }) => void;
  onImageClick?: (params: {
    imageId: string;
    batchId: string;
    src: string;
    getPos: () => number | undefined;
    editor: Editor;
  }) => void;
}
