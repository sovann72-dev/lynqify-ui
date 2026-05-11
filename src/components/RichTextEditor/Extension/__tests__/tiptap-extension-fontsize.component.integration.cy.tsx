import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { TextStyle } from '@tiptap/extension-text-style';
import { EditorContent } from '@tiptap/react';
import { CustomParagraph } from '../custom-paragraph.extension';
import { FontSize } from '../tiptap-extension-fontsize';

const FontSizeTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, TextStyle, CustomParagraph, FontSize],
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

      <div className="mb-2 flex gap-2">
        <button
          data-testid="set-fontsize-btn"
          onClick={() => {
            // @ts-ignore - setFontSize is a custom command
            editor.chain().selectAll().setFontSize('24px').run();
          }}
          className="rounded bg-blue-500 p-1 text-white text-xs"
        >
          Set 24px
        </button>
        <button
          data-testid="unset-fontsize-btn"
          onClick={() => {
            // @ts-ignore - unsetFontSize is a custom command
            editor.chain().selectAll().unsetFontSize().run();
          }}
          className="rounded bg-gray-500 p-1 text-white text-xs"
        >
          Unset
        </button>
      </div>

      <EditorContent editor={editor} className="tiptap-preview" />

      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre className="whitespace-pre-wrap">{editor.getHTML()}</pre>
      </div>
    </div>
  );
};

describe('FontSize Integration Tests', () => {
  it('should parse and render font-size from HTML', () => {
    const content = '<p><span style="font-size: 16px">Text</span></p>';
    cy.mount(<FontSizeTestBench initialContent={content} />);

    cy.get('span').should('have.attr', 'style').and('include', 'font-size: 16px');
  });

  it('should apply font-size using command', () => {
    cy.mount(<FontSizeTestBench initialContent="<p>Select Me</p>" />);

    cy.get('[data-testid="set-fontsize-btn"]').click();

    cy.get('span').should('have.attr', 'style').and('include', 'font-size: 24px');
  });

  it('should unset font-size using command', () => {
    const content = '<p><span style="font-size: 16px">Text</span></p>';
    cy.mount(<FontSizeTestBench initialContent={content} />);

    cy.get('[data-testid="unset-fontsize-btn"]').click();

    // Span might still exist but without style, or removed entirely if empty text style
    // The implementation uses removeEmptyTextStyle()
    // So if it was the only mark, the span should be removed!
    cy.get('span').should('not.exist');
    cy.get('p').should('have.text', 'Text');
  });
});
