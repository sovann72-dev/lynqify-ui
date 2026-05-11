import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { TextStyle } from '@tiptap/extension-text-style';
import { EditorContent } from '@tiptap/react';
import { CustomParagraph } from '../custom-paragraph.extension';
import { LineHeight } from '../tiptap-extension-lineheight';

const LineHeightTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, TextStyle, CustomParagraph, LineHeight],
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
          data-testid="set-lineheight-btn"
          onClick={() => {
            // @ts-ignore - setLineHeight is a custom command
            editor.chain().selectAll().setLineHeight('2').run();
          }}
          className="rounded bg-blue-500 p-1 text-white text-xs"
        >
          Set 2
        </button>
        <button
          data-testid="unset-lineheight-btn"
          onClick={() => {
            // @ts-ignore - unsetLineHeight is a custom command
            editor.chain().selectAll().unsetLineHeight().run();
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

describe('LineHeight Integration Tests', () => {
  it('should parse and render line-height from HTML', () => {
    const content = '<p><span style="line-height: 1.5">Text</span></p>';
    cy.mount(<LineHeightTestBench initialContent={content} />);

    cy.get('span').should('have.attr', 'style').and('include', 'line-height: 1.5');
  });

  it('should apply line-height using command', () => {
    cy.mount(<LineHeightTestBench initialContent="<p>Select Me</p>" />);

    cy.get('[data-testid="set-lineheight-btn"]').click();

    cy.get('span').should('have.attr', 'style').and('include', 'line-height: 2');
  });

  it('should unset line-height using command', () => {
    const content = '<p><span style="line-height: 1.5">Text</span></p>';
    cy.mount(<LineHeightTestBench initialContent={content} />);

    cy.get('[data-testid="unset-lineheight-btn"]').click();

    // Span should be removed if line-height was the only mark
    cy.get('span').should('not.exist');
    cy.get('p').should('have.text', 'Text');
  });
});
