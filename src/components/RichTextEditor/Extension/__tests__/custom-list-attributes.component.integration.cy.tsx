import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';
import { CustomParagraph } from '../custom-paragraph.extension';
import {
  CustomBulletList,
  CustomOrderedList,
  CustomListItem,
} from '../List/custom-list-item.extension';

const ListTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        Document,
        Text,
        CustomParagraph,
        CustomBulletList,
        CustomOrderedList,
        CustomListItem,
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

describe('Custom List Attributes Integration Tests', () => {
  it('should parse and render indent on bullet lists', () => {
    const content = '<ul data-indent="2"><li>Item 1</li></ul>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('ul').should('have.attr', 'data-indent', '2').and('have.css', 'padding-left', '60px'); // 20 + 2 * 20
  });

  it('should parse and render indent on ordered lists', () => {
    const content = '<ol data-indent="1"><li>Item 1</li></ol>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('ol').should('have.attr', 'data-indent', '1').and('have.css', 'padding-left', '40px'); // 20 + 1 * 20
  });

  it('should parse and render indent on list items', () => {
    const content = '<ul><li data-indent="1">Item 1</li></ul>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.attr', 'data-indent', '1');
  });

  it('should parse and render class on list items', () => {
    const content = '<ul><li class="custom-class">Item 1</li></ul>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.class', 'custom-class');
  });
});
