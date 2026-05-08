import * as React from 'react';
import { Editor } from '@tiptap/react';

export interface BatchImage {
  id: string;
  src: string;
  alt?: string;
  title?: string;
}

export interface BatchImageGalleryProps {
  batchId: string;
  images: BatchImage[];
  maxImageAmount?: number;
  height?: number;
  focusedImageIndex: number | null;
  onAdd: () => void;
  onDelete: (index: number) => void;
  onImageClick: (image: BatchImage) => void;
}

export interface BatchSegmentImagesOptions {
  initialImageRegistry?: Map<string, BatchImage[]>;
  maxImageAmount?: number;
  height?: number;
  nodeView?: React.ComponentType<BatchImageGalleryProps>;
  onAdd?: (params: {
    position: 'first' | 'last';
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
