import { Editor } from '@tiptap/core';
import BulletList from '@tiptap/extension-bullet-list';
import Document from '@tiptap/extension-document';
import ListItem from '@tiptap/extension-list-item';
import OrderedList from '@tiptap/extension-ordered-list';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { describe, it, expect, beforeEach } from 'vitest';
import { DynamicBulletStyling } from '../dynamic-bullet-styling.extension';

describe('DynamicBulletStyling Extension', () => {
  let editor: Editor;

  beforeEach(() => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        BulletList,
        OrderedList,
        ListItem,
        DynamicBulletStyling,
      ],
    });
  });

  it('should apply data-style attribute to list items inside a bullet list', () => {
    editor.commands.setContent('<ul><li>Test Item</li></ul>');
    const attributes = editor.getAttributes('listItem');
    expect(attributes['data-style']).toBe('line-height: inherit');
  });

  it('should handle nested bullet lists', () => {
    editor.commands.setContent('<ul><li>Outer<ul><li>Inner</li></ul></li></ul>');

    const doc = editor.state.doc;
    let innerListItemAttrs: any = null;

    doc.descendants((node) => {
      if (node.type.name === 'listItem' && node.textContent === 'Inner') {
        innerListItemAttrs = node.attrs;
      }
    });

    expect(innerListItemAttrs['data-style']).toBe('line-height: inherit');
  });

  it('should NOT apply data-style to ordered list items', () => {
    editor.commands.setContent('<ol><li>Ordered Item</li></ol>');
    const attributes = editor.getAttributes('listItem');
    expect(attributes['data-style']).toBe(null);
  });

  it('should apply data-style to bullet list nested inside ordered list', () => {
    editor.commands.setContent('<ol><li>Outer<ul id="inner-ul"><li>Inner</li></ul></li></ol>');

    let innerListItemAttrs: any = null;
    editor.state.doc.descendants((node) => {
      if (node.type.name === 'listItem' && node.textContent === 'Inner') {
        innerListItemAttrs = node.attrs;
      }
    });

    expect(innerListItemAttrs['data-style']).toBe('line-height: inherit');
  });
});
