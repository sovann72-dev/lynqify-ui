import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';
import { CustomParagraph } from '../custom-paragraph.extension';

const ParagraphTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, CustomParagraph],
      content: initialContent,
    });

    setEditor(instance);

    return () => {
      instance.destroy();
    };
  }, [initialContent]);

  if (!editor) return null;

  return (
    <div className="bg-white p-4">
      <h3 className="mb-2 text-sm font-bold uppercase text-gray-500">Editor Preview</h3>
      <EditorContent editor={editor} className="tiptap-preview" />

      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre className="whitespace-pre-wrap">{editor.getHTML()}</pre>
      </div>
    </div>
  );
};

describe('CustomParagraph Integration Tests', () => {
  it('should render a paragraph with default indent 0', () => {
    cy.mount(<ParagraphTestBench initialContent="<p>Hello World</p>" />);

    cy.get('p').should('have.attr', 'data-indent', '0').and('have.text', 'Hello World');
  });

  it('should render a paragraph with specific indent level', () => {
    const content = '<p data-indent="2">Indented Text</p>';
    cy.mount(<ParagraphTestBench initialContent={content} />);

    cy.get('p').should('have.attr', 'data-indent', '2').and('have.text', 'Indented Text');

    // Verify padding is applied (20px * 2 = 40px)
    cy.get('p').should('have.css', 'padding-left', '40px');
  });

  it('should apply CSS custom property for indent level in HTML output', () => {
    const content = '<p data-indent="3">More Indented</p>';
    cy.mount(<ParagraphTestBench initialContent={content} />);

    // Check HTML output in the preview area instead of the live editor DOM
    // since NodeView doesn't apply the style attribute directly.
    cy.get('pre').should('contain', '--indent-level: 3');
  });

  it('should handle zero indent correctly', () => {
    const content = '<p data-indent="0">Zero Indent</p>';
    cy.mount(<ParagraphTestBench initialContent={content} />);

    cy.get('p').should('have.attr', 'data-indent', '0');
    cy.get('p').should('not.have.css', 'padding-left', '20px');
  });
});
