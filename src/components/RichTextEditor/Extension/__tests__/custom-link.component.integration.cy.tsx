import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';
import { CustomLink } from '../custom-link.extension';
import { CustomParagraph } from '../custom-paragraph.extension';

const LinkTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        Document,
        Text,
        CustomParagraph,
        CustomLink.configure({
          openOnClick: false, // Prevent navigation during tests
        }),
      ],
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

describe('CustomLink Integration Tests', () => {
  it('should render a link with data-note-file-id', () => {
    const content = '<p><a href="https://example.com" data-note-file-id="123">Link</a></p>';
    cy.mount(<LinkTestBench initialContent={content} />);

    cy.get('a')
      .should('have.attr', 'href', 'https://example.com')
      .and('have.attr', 'data-note-file-id', '123')
      .and('have.text', 'Link');
  });

  it('should clear stored marks when paragraph becomes empty', () => {
    const content = '<p><a href="https://example.com">Link</a></p>';
    cy.mount(<LinkTestBench initialContent={content} />);

    // Focus the editor and delete the link text
    cy.get('.tiptap-preview').click().type('{backspace}{backspace}{backspace}{backspace}');

    // Paragraph should be empty now
    cy.get('p').should('have.text', '');

    // Type new text
    cy.get('.tiptap-preview').type('New Text');

    // Verify that "New Text" is NOT inside an anchor tag
    cy.get('a').should('not.exist');
    cy.get('p').should('have.text', 'New Text');
  });

  it('should support target and rel attributes', () => {
    const content =
      '<p><a href="https://example.com" target="_blank" rel="noopener noreferrer">External Link</a></p>';
    cy.mount(<LinkTestBench initialContent={content} />);

    cy.get('a')
      .should('have.attr', 'target', '_blank')
      .and('have.attr', 'rel', 'noopener noreferrer');
  });

  it('should NOT allow javascript: protocol', () => {
    // Note: Tiptap Link extension should handle this if configured correctly.
    // If not, our test will fail and we'll fix it.
    const content = '<p><a href="javascript:alert(1)">Dangerous Link</a></p>';
    cy.mount(<LinkTestBench initialContent={content} />);

    // Tiptap Link extension removes the whole link mark for dangerous protocols by default.
    cy.get('a').should('not.exist');
  });
});
