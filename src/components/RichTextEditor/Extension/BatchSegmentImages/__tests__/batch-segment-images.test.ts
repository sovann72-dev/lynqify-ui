import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BatchSegmentImagesExtension } from '../batch-segment-images.extension';
import type { BatchImage } from '../batch-segment-images.types';

describe('BatchSegmentImagesExtension', () => {
  let editor: Editor;

  beforeEach(() => {
    // Mock crypto.randomUUID if not available in the environment
    if (!global.crypto) {
      (global as any).crypto = {};
    }
    if (!global.crypto.randomUUID) {
      global.crypto.randomUUID = vi.fn().mockReturnValue('1234-5678-9012');
    }

    editor = new Editor({
      extensions: [Document, Text, BatchSegmentImagesExtension],
    });
  });

  describe('Commands', () => {
    it('should insert batch images and seed storage', () => {
      const images: BatchImage[] = [
        { id: 'img1', src: 'src1', alt: 'alt1' },
        { id: 'img2', src: 'src2', alt: 'alt2' },
      ];

      editor.commands.insertBatchImages({
        batchId: 'batch1',
        images,
      });

      // Check if node was inserted
      const html = editor.getHTML();
      expect(html).toContain('data-batch-id="batch1"');

      // Check storage
      const storage = editor.storage.batchSegmentImages as {
        imageRegistry: Map<string, BatchImage[]>;
      };
      expect(storage.imageRegistry.has('batch1')).toBe(true);
      expect(storage.imageRegistry.get('batch1')).toEqual(images);
    });
  });

  describe('Parsing', () => {
    it('should parse HTML correctly', () => {
      const html = `
        <div data-batch-id="batch2">
          <img data-id="img3" src="src3" alt="alt3">
          <img data-id="img4" src="src4" title="title4">
        </div>
      `;

      editor.commands.setContent(html);

      const node = editor.state.doc.firstChild;
      expect(node).toBeTruthy();
      expect(node?.type.name).toBe('batchSegmentImages');
      expect(node?.attrs.batchId).toBe('batch2');
      expect(node?.attrs.images).toEqual([
        { id: 'img3', src: 'src3', alt: 'alt3' },
        { id: 'img4', src: 'src4', title: 'title4' },
      ]);
    });
  });

  describe('Rendering', () => {
    it('should render HTML correctly', () => {
      const images: BatchImage[] = [
        { id: 'img1', src: 'src1', alt: 'alt1' },
        { id: 'img2', src: 'src2', title: 'title2' },
      ];

      editor.commands.insertBatchImages({
        batchId: 'batch1',
        images,
      });

      const html = editor.getHTML();
      expect(html).toContain('data-batch-id="batch1"');
      expect(html).toContain('src="src1"');
      expect(html).toContain('alt="alt1"');
      expect(html).toContain('src="src2"');
      expect(html).toContain('title="title2"');
    });
  });
});
