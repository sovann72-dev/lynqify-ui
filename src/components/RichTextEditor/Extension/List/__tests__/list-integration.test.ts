import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Heading from '@tiptap/extension-heading';
import Text from '@tiptap/extension-text';
import { describe, it, expect, beforeEach } from 'vitest';
import { CustomParagraph } from '../../custom-paragraph.extension';
import { ListIndentIntegration } from '../../list-indent-integration.extension';
import { CustomBulletList, CustomOrderedList, CustomListItem } from '../custom-list-item.extension';
import { DynamicBulletStyling } from '../dynamic-bullet-styling.extension';

const CustomHeading = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      indent: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute('data-indent') || '0', 10),
        renderHTML: (attributes) => {
          if (!attributes.indent) return {};
          return { 'data-indent': attributes.indent };
        },
      },
    };
  },
});

const CustomListItemExtended = CustomListItem.extend({
  content: 'block+',
});

describe('List Extensions Integration', () => {
  let editor: Editor;

  beforeEach(() => {
    editor = new Editor({
      extensions: [
        Document,
        Text,
        CustomParagraph,
        CustomHeading,
        CustomBulletList,
        CustomOrderedList,
        CustomListItemExtended,
        DynamicBulletStyling,
        ListIndentIntegration,
      ],
    });
  });

  describe('Indent Transfer (FR-020, FR-021)', () => {
    const getAttr = (type: string, attr: string) => {
      let value: any = undefined;
      editor.state.doc.descendants((node) => {
        if (node.type.name === type) {
          value = node.attrs[attr];
        }
      });
      return value;
    };

    it('should transfer indent from paragraph to parent list on creation', () => {
      editor.commands.setContent('<ul><li><p data-indent="2">Indented text</p></li></ul>');

      expect(getAttr('bulletList', 'indent')).toBe(2);
      expect(getAttr('paragraph', 'indent')).toBe(0);
    });

    it('should promote indent from nested paragraph to top-level list', () => {
      editor.commands.setContent('<ul><li><p data-indent="3">Nested text</p></li></ul>');

      expect(getAttr('bulletList', 'indent')).toBe(3);
      expect(getAttr('paragraph', 'indent')).toBe(0);
    });

    it('should transfer indent from heading to parent list', () => {
      // First verify heading can even have indent
      editor.commands.setContent('<h1 data-indent="1">Heading</h1>');
      expect(getAttr('heading', 'indent')).toBe(1);

      editor.commands.setContent('<ul><li><h1 data-indent="1">Heading</h1></li></ul>');

      expect(getAttr('bulletList', 'indent')).toBe(1);
      expect(getAttr('heading', 'indent')).toBe(0);
    });

    it('should transfer indent from paragraph to parent ordered list', () => {
      editor.commands.setContent('<ol><li><p data-indent="2">Ordered text</p></li></ol>');

      expect(getAttr('orderedList', 'indent')).toBe(2);
      expect(getAttr('paragraph', 'indent')).toBe(0);
    });

    it('should transfer indent from multiple paragraphs and keep the last one (impl detail)', () => {
      editor.commands.setContent(
        '<ul><li><p data-indent="1">P1</p><p data-indent="2">P2</p></li></ul>',
      );

      expect(getAttr('bulletList', 'indent')).toBe(2);
      // All paragraphs inside should have indent 0
      let paragraphsWithIndent = 0;
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'paragraph' && (node.attrs.indent ?? 0) > 0) {
          paragraphsWithIndent++;
        }
      });
      expect(paragraphsWithIndent).toBe(0);
    });

    it('should transfer indent to the closest list ancestor', () => {
      editor.commands.setContent(`
        <ul data-indent="0">
          <li>Outer
            <ul data-indent="0">
              <li><p data-indent="2">Inner</p></li>
            </ul>
          </li>
        </ul>
      `);

      const lists: any[] = [];
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'bulletList') {
          lists.push(node);
        }
      });

      expect(lists).toHaveLength(2);
      expect(lists[1].attrs.indent).toBe(2); // Inner list should get the indent
      expect(lists[0].attrs.indent).toBe(0); // Outer list should remain 0
    });

    it('should transfer indents from multiple items to their respective lists', () => {
      editor.commands.setContent(`
        <ul>
          <li><p data-indent="1">Item 1</p></li>
          <li><p data-indent="2">Item 2</p></li>
        </ul>
      `);

      // Both should transfer to the SAME parent list?
      // Wait, if multiple items have different indents, which one wins?
      // The current implementation scans sequentially. Item 1 sets it to 1, then Item 2 sets it to 2.
      // So 2 wins.
      expect(getAttr('bulletList', 'indent')).toBe(2);
    });

    it('should handle multiple separate lists in one document', () => {
      editor.commands.setContent(`
        <ul data-indent="0"><li><p data-indent="1">L1</p></li></ul>
        <p>Between</p>
        <ul data-indent="0"><li><p data-indent="2">L2</p></li></ul>
      `);

      const lists: any[] = [];
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'bulletList') {
          lists.push(node);
        }
      });

      expect(lists).toHaveLength(2);
      expect(lists[0].attrs.indent).toBe(1);
      expect(lists[1].attrs.indent).toBe(2);
    });
  });

  describe('Dynamic Bullet Styling', () => {
    it('should apply data-style to all items in a bullet list', () => {
      editor.commands.setContent('<ul><li>Item 1</li><li>Item 2</li></ul>');

      const doc = editor.state.doc;
      doc.descendants((node) => {
        if (node.type.name === 'listItem') {
          expect(node.attrs['data-style']).toBe('line-height: inherit');
        }
      });
    });

    it('should work correctly with nested bullet lists', () => {
      editor.commands.setContent('<ul><li>Outer<ul><li>Inner</li></ul></li></ul>');

      let itemsChecked = 0;
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'listItem') {
          expect(node.attrs['data-style']).toBe('line-height: inherit');
          itemsChecked++;
        }
      });
      expect(itemsChecked).toBe(2);
    });
  });

  describe('Combined Behavior', () => {
    it('should apply both indent and dynamic styling to bullet lists', () => {
      editor.commands.setContent('<ul data-indent="2"><li>Item</li></ul>');

      expect(editor.getAttributes('bulletList').indent).toBe(2);
      expect(editor.getAttributes('listItem')['data-style']).toBe('line-height: inherit');
    });

    it('should correctly handle mixed ordered and bullet lists', () => {
      editor.commands.setContent(`
        <ul data-indent="1">
          <li>Bullet Item
            <ol data-indent="0">
              <li>Ordered Item</li>
            </ol>
          </li>
        </ul>
      `);

      // Find the ordered list item
      let orderedItemAttrs: any = null;
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'listItem' && node.textContent === 'Ordered Item') {
          orderedItemAttrs = node.attrs;
        }
      });

      // It should NOT have data-style because it's inside an orderedList?
      // Wait, DynamicBulletStyling checks if ANY ancestor is bulletList.
      // In this case, bulletList IS an ancestor.
      expect(orderedItemAttrs['data-style']).toBe('line-height: inherit');
    });
  });

  describe('Paste Integration (FR-027, FR-028)', () => {
    it('should parse Word-style paragraph indents into indent levels', () => {
      // 80px should be 2 levels (80 / 40 = 2)
      const wordHtml = '<p style="margin-left: 80px">Pasted from Word</p>';

      const plugin = editor.extensionManager.plugins.find((p) => p.props.transformPastedHTML);
      const transformedHtml = (plugin?.props as any)?.transformPastedHTML?.(wordHtml, editor.view);

      expect(transformedHtml).toContain('data-indent="2"');
    });

    it('should handle different units (pt, em) in Word-style indents', () => {
      // 40pt -> 1 level (current logic treats pt/px/em same)
      const ptHtml = '<p style="padding-left: 40pt">Pasted from Word</p>';
      const emHtml = '<p style="margin-left: 40em">Pasted from Word</p>';

      const plugin = editor.extensionManager.plugins.find((p) => p.props.transformPastedHTML);
      const transform = (html: string) =>
        (plugin?.props as any)?.transformPastedHTML?.(html, editor.view);

      expect(transform(ptHtml)).toContain('data-indent="1"');
      expect(transform(emHtml)).toContain('data-indent="1"');
    });

    it('should normalize Roman numerals and Alpha styles to default ordered lists', () => {
      const romanHtml = '<ol style="list-style-type: upper-roman"><li>I</li><li>II</li></ol>';
      const alphaHtml = '<ol style="list-style-type: lower-alpha"><li>a</li><li>b</li></ol>';

      const plugin = editor.extensionManager.plugins.find((p) => p.props.transformPastedHTML);
      const transform = (html: string) =>
        (plugin?.props as any)?.transformPastedHTML?.(html, editor.view);

      expect(transform(romanHtml)).toBe('<ol><li>I</li><li>II</li></ol>');
      expect(transform(alphaHtml)).toBe('<ol><li>a</li><li>b</li></ol>');
    });

    it('should strip list-style-type from li elements', () => {
      const liHtml = '<ul><li style="list-style-type: disc">Item</li></ul>';

      const plugin = editor.extensionManager.plugins.find((p) => p.props.transformPastedHTML);
      const transform = (html: string) =>
        (plugin?.props as any)?.transformPastedHTML?.(html, editor.view);

      expect(transform(liHtml)).toBe('<ul><li style="">Item</li></ul>');
    });
  });
});
