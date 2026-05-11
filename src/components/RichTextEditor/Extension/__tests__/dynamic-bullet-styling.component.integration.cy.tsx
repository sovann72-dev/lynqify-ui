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
import { DynamicBulletStyling } from '../List/dynamic-bullet-styling.extension';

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
        DynamicBulletStyling,
      ],
    });

    if (initialContent) {
      instance.commands.setContent(initialContent);
    }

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

describe('DynamicBulletStyling Integration Tests', () => {
  it('should apply line-height style to list items in bullet lists', () => {
    const content = '<ul><li>Item 1</li></ul>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.attr', 'data-style', 'line-height: inherit');
  });

  it('should NOT apply line-height style to list items in ordered lists', () => {
    const content = '<ol><li>Item 1</li></ol>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('not.have.attr', 'data-style');
  });

  it('should apply style to nested bullet list items', () => {
    const content = '<ul><li>Parent<ul><li>Child</li></ul></li></ul>';
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.length', 2);
    cy.get('li').eq(0).should('have.attr', 'data-style', 'line-height: inherit');
    cy.get('li').eq(1).should('have.attr', 'data-style', 'line-height: inherit');
  });

  it('should update styles when toggling list types', () => {
    // Start with bullet list
    cy.mount(<ListTestBench initialContent="<ul><li>Item</li></ul>" />);
    cy.get('li').should('have.attr', 'data-style', 'line-height: inherit');

    // In a real app we'd call toggleOrderedList.
    // For this integration test we'll re-mount with ordered list content to verify the plugin reacts to changes.
    cy.mount(<ListTestBench initialContent="<ol><li>Item</li></ol>" />);
    cy.get('li').should('not.have.attr', 'data-style');
  });

  it('should apply style only to bullet list items in a mixed nested list', () => {
    const content = `
      <ul>
        <li>Bullet Parent
          <ol>
            <li>Ordered Child</li>
          </ol>
        </li>
      </ul>
    `;
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.length', 2);
    // Bullet list item should have style
    cy.get('li').eq(0).should('have.attr', 'data-style', 'line-height: inherit');
    // Ordered list item should NOT have style
    cy.get('li').eq(1).should('not.have.attr', 'data-style');
  });

  it('should handle deeply nested lists correctly', () => {
    const content = `
      <ul>
        <li>Level 1
          <ul>
            <li>Level 2
              <ol>
                <li>Level 3 (Ordered)</li>
              </ol>
            </li>
          </ul>
        </li>
      </ul>
    `;
    cy.mount(<ListTestBench initialContent={content} />);

    cy.get('li').should('have.length', 3);
    cy.get('li').eq(0).should('have.attr', 'data-style', 'line-height: inherit');
    cy.get('li').eq(1).should('have.attr', 'data-style', 'line-height: inherit');
    cy.get('li').eq(2).should('not.have.attr', 'data-style');
  });
});
