import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';
import { CustomMention } from '../custom-mention.extension';
import { CustomParagraph } from '../custom-paragraph.extension';

const MentionTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        Document,
        Text,
        CustomParagraph,
        CustomMention.configure({
          HTMLAttributes: {
            class: 'mention',
          },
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

      <button
        data-testid="create-mention-btn"
        onClick={() => {
          // @ts-ignore - createMention is a custom command
          editor.commands.createMention({ id: '2', label: 'Jane Doe', value: 'jane.doe' });
        }}
        className="mb-2 rounded bg-blue-500 p-1 text-white text-xs"
      >
        Create Mention
      </button>

      <EditorContent editor={editor} className="tiptap-preview" />

      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre className="whitespace-pre-wrap">{editor.getHTML()}</pre>
      </div>
    </div>
  );
};

describe('CustomMention Integration Tests', () => {
  it('should render a mention with data-value', () => {
    const content =
      '<p><span data-type="mention" data-id="1" data-label="John Doe" data-value="john.doe">@John Doe</span></p>';
    cy.mount(<MentionTestBench initialContent={content} />);

    // Tiptap's mention usually renders as a span or similar with data attributes
    cy.get('span.mention')
      .should('have.attr', 'data-type', 'mention')
      .and('have.attr', 'data-id', '1')
      .and('have.attr', 'data-value', 'john.doe');
  });

  it('should insert a mention using createMention command', () => {
    cy.mount(<MentionTestBench />);

    cy.get('[data-testid="create-mention-btn"]').click();

    cy.get('span.mention')
      .should('have.attr', 'data-id', '2')
      .and('have.attr', 'data-value', 'jane.doe');
  });
});
