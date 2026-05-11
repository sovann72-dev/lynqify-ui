import * as React from 'react';
import Document from '@tiptap/extension-document';
import Heading from '@tiptap/extension-heading';
import Text from '@tiptap/extension-text';
import { EditorContent, useEditor } from '@tiptap/react';

import { CustomParagraph } from '../../custom-paragraph.extension';
import {
  CustomBulletList,
  CustomOrderedList,
  CustomListItem,
} from '../../List/custom-list-item.extension';
import { ListIndentIntegration } from '../../list-indent-integration.extension';
import { IndentExtension } from '../indent.extension';

const IndentTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const editor = useEditor({
    extensions: [
      Document,
      Text,
      CustomParagraph,
      Heading,
      IndentExtension.configure({
        types: ['paragraph', 'heading', 'bulletList', 'orderedList'],
      }),
      CustomBulletList,
      CustomOrderedList,
      CustomListItem,
      ListIndentIntegration,
    ],
    content: '',
  });

  React.useEffect(() => {
    if (editor && initialContent) {
      editor.commands.setContent(initialContent);
    }
  }, [editor, initialContent]);

  if (!editor) return null;

  return (
    <div className="bg-white p-4">
      <h3 className="mb-2 text-sm font-bold uppercase text-gray-500">Editor Preview</h3>
      <EditorContent editor={editor} className="tiptap-preview" />

      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre className="whitespace-pre-wrap" data-testid="html-output">
          {editor.getHTML()}
        </pre>
      </div>
    </div>
  );
};

describe('Indent Visual Tests', () => {
  it('should visually apply padding for indent level 1', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="1">Indent 1</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '1');
    cy.get('p').should('have.css', 'padding-left', '20px');
  });

  it('should visually apply padding for indent level 2', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="2">Indent 2</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '2');
    cy.get('p').should('have.css', 'padding-left', '40px');
  });

  it('should apply padding to headings as well', () => {
    cy.mount(<IndentTestBench initialContent='<h1 data-indent="2">Heading Indent</h1>' />);

    cy.get('h1').should('have.attr', 'data-indent', '2');
    cy.get('h1').should('have.css', 'padding-left', '40px');
  });

  it('should handle zero or missing indent', () => {
    cy.mount(<IndentTestBench initialContent="<p>No indent</p>" />);

    // CustomParagraph NodeView sets data-indent="0" for default indent
    cy.get('p').should('have.attr', 'data-indent', '0');
    // And it shouldn't have padding-left style if indent is 0
    cy.get('p').should('not.have.css', 'padding-left', '20px');
  });

  it('should render correct padding for lists with indent', () => {
    cy.mount(<IndentTestBench initialContent='<ul data-indent="2"><li>Item</li></ul>' />);

    cy.get('ul').should('have.attr', 'data-indent', '2');
    cy.get('ul').should('have.css', 'padding-left', '60px');
  });

  it('should handle multiple nodes with different indents', () => {
    const content = `
      <p data-indent="1">P1</p>
      <p data-indent="3">P3</p>
    `;
    cy.mount(<IndentTestBench initialContent={content} />);

    cy.get('p').eq(0).should('have.attr', 'data-indent', '1');
    cy.get('p').eq(0).should('have.css', 'padding-left', '20px');

    cy.get('p').eq(1).should('have.attr', 'data-indent', '3');
    cy.get('p').eq(1).should('have.css', 'padding-left', '60px');
  });

  it('should handle large indent levels', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="5">Large indent</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '5');
    cy.get('p').should('have.css', 'padding-left', '100px');
  });

  it('should promote indent from paragraph to parent list', () => {
    const content = '<ul><li><p data-indent="2">Text</p></li></ul>';
    cy.mount(<IndentTestBench initialContent={content} />);

    // The appendTransaction should move the indent to the list
    cy.get('ul').should('have.attr', 'data-indent', '2');
    cy.get('ul').should('have.css', 'padding-left', '60px');

    // And set it to 0 on the paragraph
    cy.get('p').should('have.attr', 'data-indent', '0');
  });

  it('should promote indent from heading to parent list', () => {
    const content = '<ul><li><h1 data-indent="3">Heading</h1></li></ul>';
    cy.mount(<IndentTestBench initialContent={content} />);

    // Check if heading was parsed and exists
    cy.get('h1').should('exist');

    cy.get('ul').should('have.attr', 'data-indent', '3');
    cy.get('ul').should('have.css', 'padding-left', '80px');

    // Heading should have indent 0 now. Since standard renderHTML removes it for 0,
    // we check that it's either '0' or doesn't exist.
    cy.get('h1')
      .invoke('attr', 'data-indent')
      .then((val) => {
        if (val) expect(val).to.equal('0');
      });
  });

  it('should outdent with Shift+Tab', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="2">Indented</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '2');

    // Focus and press Shift+Tab
    cy.get('.tiptap-preview').trigger('keydown', { key: 'Tab', shiftKey: true });

    cy.get('p').should('have.attr', 'data-indent', '1');
    cy.get('p').should('have.css', 'padding-left', '20px');
  });

  it('should outdent with Backspace at the start of a line', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="1">Indented</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '1');

    // Focus at start and press Backspace
    // {home} moves cursor to start of line
    cy.get('.tiptap-preview').click().type('{home}{backspace}');

    cy.get('p').should('have.attr', 'data-indent', '0');
    cy.get('p').should('not.have.css', 'padding-left', '20px');
  });

  it('should NOT outdent with Backspace if cursor is NOT at start', () => {
    cy.mount(<IndentTestBench initialContent='<p data-indent="1">Indented</p>' />);

    cy.get('p').should('have.attr', 'data-indent', '1');

    // Focus at end and press Backspace
    cy.get('.tiptap-preview').click().type('{backspace}');

    // It should just delete the last character, not outdent
    cy.get('p').should('have.attr', 'data-indent', '1');
    cy.get('p').should('contain', 'Indente');
  });

  it('should promote indent to the closest list ancestor', () => {
    const content = `
      <ul>
        <li>Outer
          <ul>
            <li><p data-indent="2">Inner</p></li>
          </ul>
        </li>
      </ul>
    `;
    cy.mount(<IndentTestBench initialContent={content} />);

    // Inner list should get the indent
    cy.get('ul').eq(1).should('have.attr', 'data-indent', '2');
    cy.get('ul').eq(1).should('have.css', 'padding-left', '60px');

    // Outer list should have default indent 0 (due to CustomBulletList NodeView)
    cy.get('ul').eq(0).should('have.attr', 'data-indent', '0');

    // Paragraph should be set to 0
    cy.get('p').should('have.attr', 'data-indent', '0');
  });

  it('should transfer indent from multiple paragraphs and keep the last one', () => {
    const content = '<ul><li><p data-indent="1">P1</p><p data-indent="2">P2</p></li></ul>';
    cy.mount(<IndentTestBench initialContent={content} />);

    // The list should get the indent of the last processed paragraph (P2)
    cy.get('ul').should('have.attr', 'data-indent', '2');

    // Both paragraphs should have indent 0
    cy.get('p').eq(0).should('have.attr', 'data-indent', '0');
    cy.get('p').eq(1).should('have.attr', 'data-indent', '0');
  });

  it('should promote indent to ordered lists', () => {
    const content = '<ol><li><p data-indent="2">Text</p></li></ol>';
    cy.mount(<IndentTestBench initialContent={content} />);

    cy.get('ol').should('have.attr', 'data-indent', '2');
    cy.get('ol').should('have.css', 'padding-left', '60px');

    cy.get('p').should('have.attr', 'data-indent', '0');
  });
});
