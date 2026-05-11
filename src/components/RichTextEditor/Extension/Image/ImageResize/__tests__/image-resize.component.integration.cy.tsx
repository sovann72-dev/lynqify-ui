import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';

import { ImageResize } from '../image-resize';

const ImageResizeTestBench = ({
  initialContent = '',
  options = {},
}: {
  initialContent?: string;
  options?: any;
}) => {
  const [editor, setEditor] = React.useState<any>(null);
  const [html, setHtml] = React.useState(initialContent);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, Paragraph, ImageResize.configure(options)],
      content: initialContent,
      onUpdate: ({ editor }) => {
        setHtml(editor.getHTML());
      },
    });

    setEditor(instance);

    return () => {
      instance.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!editor) return null;

  return (
    <div className="bg-white p-8" style={{ width: '800px' }}>
      <h3 className="mb-4 text-sm font-bold uppercase text-gray-500">Image Resize Test Bench</h3>
      <div className="border border-gray-200 p-4">
        <EditorContent editor={editor} className="tiptap-preview" />
      </div>
      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">HTML Output:</h3>
        <pre data-testid="html-output" className="whitespace-pre-wrap">
          {html}
        </pre>
      </div>
    </div>
  );
};

describe('ImageResize Integration Tests', () => {
  const testImage = 'https://placehold.co/600x400';

  it('should render the image with correct initial width', () => {
    const content = `<img src="${testImage}" width="300">`;
    cy.mount(<ImageResizeTestBench initialContent={content} />);

    cy.get('img').should('have.attr', 'src', testImage);
    cy.get('img').should('have.attr', 'width', '300');
  });

  it('should show resize handles when clicked', () => {
    cy.mount(<ImageResizeTestBench initialContent={`<img src="${testImage}" width="300">`} />);

    // Click the image to select it and trigger handles creation
    cy.get('img').click({ force: true });

    // Check for resize handles (dots)
    // They are divs inside the container
    cy.get('img').parent().find('div').should('have.length.at.least', 4);
  });

  it('should resize the image when dragging a handle', () => {
    cy.mount(<ImageResizeTestBench initialContent={`<img src="${testImage}" width="300">`} />);

    cy.get('img').click({ force: true });

    // Get a resize handle
    cy.get('img').parent().find('div').last().as('handle');

    // Perform drag
    cy.get('@handle')
      .trigger('mousedown', { which: 1, force: true })
      .trigger('mousemove', { clientX: 500, clientY: 500, force: true })
      .trigger('mouseup', { force: true });

    // Verify width changed in HTML output or on the element
    cy.get('img')
      .invoke('attr', 'width')
      .then((width) => {
        expect(Number(width)).to.be.not.equal(300);
      });
  });

  it('should respect minWidth limits', () => {
    cy.mount(
      <ImageResizeTestBench
        initialContent={`<img src="${testImage}" width="200">`}
        options={{ minWidth: 150 }}
      />,
    );
    cy.get('img').click({ force: true });

    // Resize to something very small
    cy.get('img')
      .parent()
      .find('div')
      .last()
      .trigger('mousedown', { which: 1, force: true })
      .trigger('mousemove', { clientX: -500, clientY: -500, force: true })
      .trigger('mouseup', { force: true });

    // Should be at least minWidth
    cy.get('img')
      .invoke('attr', 'width')
      .then((width) => {
        expect(Number(width)).to.be.at.least(150);
      });
  });

  it('should respect maxWidth limits', () => {
    cy.mount(
      <ImageResizeTestBench
        initialContent={`<img src="${testImage}" width="300">`}
        options={{ maxWidth: 400 }}
      />,
    );
    cy.get('img').click({ force: true });

    cy.get('img')
      .parent()
      .find('div')
      .last()
      .trigger('mousedown', { which: 1, force: true })
      .trigger('mousemove', { clientX: 1000, clientY: 1000, force: true })
      .trigger('mouseup', { force: true });

    // It should be capped at maxWidth
    cy.get('img')
      .invoke('attr', 'width')
      .then((width) => {
        expect(Number(width)).to.be.at.most(400);
      });
  });

  it('should persist width changes in HTML output', () => {
    cy.mount(<ImageResizeTestBench initialContent={`<img src="${testImage}" width="300">`} />);

    cy.get('img').click({ force: true });

    // Resize it
    cy.get('img')
      .parent()
      .find('div')
      .last()
      .trigger('mousedown', { which: 1, force: true })
      .trigger('mousemove', { clientX: 500, clientY: 500, force: true })
      .trigger('mouseup', { force: true });

    cy.get('img')
      .invoke('attr', 'width')
      .then((newWidth) => {
        // Verify the HTML output contains the new width
        cy.get('[data-testid="html-output"]').should('contain', `width="${newWidth}"`);

        // Re-mount with the generated HTML
        cy.get('[data-testid="html-output"]')
          .invoke('text')
          .then((html) => {
            cy.mount(<ImageResizeTestBench initialContent={html} />);
            cy.get('img').should('have.attr', 'width', newWidth);
          });
      });
  });

  it('should insert an image using setResizableImage command', () => {
    const TestBenchWithCommand = () => {
      const [editor, setEditor] = React.useState<any>(null);

      React.useEffect(() => {
        const instance = new Editor({
          extensions: [Document, Text, Paragraph, ImageResize],
          content: '<p>Empty</p>',
        });
        setEditor(instance);
        return () => instance.destroy();
      }, []);

      return (
        <div>
          <EditorContent editor={editor} />
          <button
            data-testid="insert-btn"
            onClick={() => {
              editor?.commands.setResizableImage({
                src: testImage,
                width: 250,
                alt: 'Command Inserted',
              });
            }}
          >
            Insert Image
          </button>
        </div>
      );
    };

    cy.mount(<TestBenchWithCommand />);
    cy.get('img').should('not.exist');
    cy.get('[data-testid="insert-btn"]').click();
    cy.get('img').should('exist').and('have.attr', 'src', testImage);
    cy.get('img').should('have.attr', 'width', '250');
    cy.get('img').should('have.attr', 'alt', 'Command Inserted');
  });

  it('should delete the selected image on Backspace', () => {
    cy.mount(<ImageResizeTestBench initialContent={`<img src="${testImage}" width="300">`} />);

    cy.get('img').should('exist');

    // Click to select the image
    cy.get('img').click({ force: true });

    // Ensure it's selected (the wrapper should have the ProseMirror-selectednode class)
    cy.get('.ProseMirror-selectednode').should('exist');

    // Trigger Backspace keydown event on the editor
    cy.get('.tiptap-preview').trigger('keydown', { key: 'Backspace' });

    // Image should be removed
    cy.get('img').should('not.exist');
  });
});
