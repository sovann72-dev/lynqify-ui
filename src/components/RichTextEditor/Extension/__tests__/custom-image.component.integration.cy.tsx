import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';
import { CustomImage } from '../custom-image.extension';
import { CustomParagraph } from '../custom-paragraph.extension';

const ImageTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, CustomParagraph, CustomImage],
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

describe('CustomImage Integration Tests', () => {
  it('should parse and render image with data-id', () => {
    const content = '<p><img src="https://placehold.co/600x400" data-id="img-123"></p>';
    cy.mount(<ImageTestBench initialContent={content} />);

    cy.get('img')
      .should('have.attr', 'src', 'https://placehold.co/600x400')
      .and('have.attr', 'data-id', 'img-123');
  });

  it('should render image without data-id if not provided', () => {
    const content = '<p><img src="https://placehold.co/600x400"></p>';
    cy.mount(<ImageTestBench initialContent={content} />);

    cy.get('img')
      .should('have.attr', 'src', 'https://placehold.co/600x400')
      .and('not.have.attr', 'data-id');
  });
});
