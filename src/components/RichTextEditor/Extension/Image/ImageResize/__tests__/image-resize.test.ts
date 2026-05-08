import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { describe, it, expect, beforeEach } from 'vitest';

import { ImageResize } from '../image-resize';

describe('ImageResize Extension', () => {
  let editor: Editor;

  beforeEach(() => {
    editor = new Editor({
      extensions: [Document, Text, Paragraph, ImageResize],
    });
  });

  it('should have the correct name', () => {
    expect(ImageResize.name).toBe('imageResize');
  });

  it('should add the setResizableImage command', () => {
    expect(editor.commands.setResizableImage).toBeDefined();
  });

  it('should insert an image with the command', () => {
    editor.commands.setResizableImage({
      src: 'test.png',
      alt: 'test image',
      width: 300,
    });

    const html = editor.getHTML();
    expect(html).toContain('img');
    expect(html).toContain('src="test.png"');
    expect(html).toContain('alt="test image"');
    expect(html).toContain('width="300"');
  });

  describe('Attributes', () => {
    it('should handle id attribute', () => {
      editor.commands.insertContent({
        type: 'imageResize',
        attrs: {
          src: 'test.png',
          id: 'test-id',
        },
      });

      const html = editor.getHTML();
      expect(html).toContain('data-id="test-id"');
    });

    it('should handle width attribute', () => {
      editor.commands.insertContent({
        type: 'imageResize',
        attrs: {
          src: 'test.png',
          width: 400,
        },
      });

      const html = editor.getHTML();
      expect(html).toContain('width="400"');
    });
  });

  describe('Backspace behavior', () => {
    it('should delete the image on Backspace when selected', () => {
      editor.commands.setResizableImage({ src: 'test.png' });

      // Select the node
      editor.commands.setNodeSelection(0);

      // Simulate Backspace keydown
      const event = new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true });
      editor.view.dom.dispatchEvent(event);

      // Since it's a Tiptap keyboard shortcut, it might not return true from dispatchEvent
      // if it's handled by Prosemirror's keymap.
      // But we can check if the node was deleted.
      expect(editor.getHTML()).toBe('<p></p>');
    });
  });
});
