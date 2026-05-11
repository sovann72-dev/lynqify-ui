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
import { ListIndentIntegration } from '../list-indent-integration.extension';

const PasteTestBench = () => {
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const [html, setHtml] = React.useState('');

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        ListIndentIntegration,
        Document,
        Text,
        CustomParagraph,
        CustomBulletList,
        CustomOrderedList,
        CustomListItem,
      ],
      content: '',
      onUpdate: ({ editor }) => {
        setHtml(editor.getHTML());
      },
    });

    setEditor(instance);
    setHtml(instance.getHTML());
    // @ts-ignore
    window.editor = instance;

    return () => {
      instance.destroy();
    };
  }, []);

  if (!editor) return null;

  return (
    <div className="bg-white p-4">
      <h3 className="mb-2 text-sm font-bold uppercase text-gray-500">Editor Preview</h3>
      <EditorContent editor={editor} className="tiptap-preview" />
      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre data-testid="html-output" className="whitespace-pre-wrap">
          {html}
        </pre>
      </div>
    </div>
  );
};

describe('ListIndentIntegration Paste Tests', () => {
  it('should convert padding-left to data-indent via transformPastedHTML', () => {
    cy.mount(<PasteTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor;
      const html = '<p style="padding-left: 80px">Pasted Text</p>';

      let transformed = html;
      editor.view.someProp('transformPastedHTML', (f: any) => {
        transformed = f(transformed);
        return false; // continue iterating
      });

      cy.log('TRANSFORMED HTML:', transformed);
      editor.commands.insertContent(transformed);
    });

    // 80px should be indent 2
    cy.get('[data-testid="html-output"]')
      .invoke('text')
      .then((text) => cy.log('OUTPUT:', text));
    cy.get('[data-testid="html-output"]', { timeout: 10000 }).should('contain', 'data-indent="2"');
  });

  it('should normalize list styles via transformPastedHTML', () => {
    cy.mount(<PasteTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor;
      const html = `
        <ol style="list-style-type: upper-roman">
          <li style="list-style-type: none">Item 1</li>
        </ol>
      `;

      let transformed = html;
      editor.view.someProp('transformPastedHTML', (f: any) => {
        transformed = f(transformed);
        return false; // continue iterating
      });

      editor.commands.insertContent(transformed);
    });

    // Should remove list-style-type
    cy.get('[data-testid="html-output"]').should('not.contain', 'upper-roman');
    cy.get('[data-testid="html-output"]').should('not.contain', 'list-style-type: none');
    cy.get('ol').should('exist');
  });
});
