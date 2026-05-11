import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { NodeSelection } from '@tiptap/pm/state';
import { EditorContent } from '@tiptap/react';
import { Video } from '../video.extension';

const VideoTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Paragraph, Text, Video],
      content: initialContent,
    });

    setEditor(instance);
    (window as any).editor = instance;

    return () => {
      instance.destroy();
      (window as any).editor = null;
    };
  }, [initialContent]);

  if (!editor) return null;

  return (
    <div className="bg-white p-4">
      <div className="mb-4 flex gap-2">
        <button
          onClick={() =>
            editor.commands.setVideo({ src: 'https://www.w3schools.com/html/mov_bbb.mp4' })
          }
          className="rounded bg-blue-500 px-2 py-1 text-white"
          data-testid="set-video"
        >
          Set Video
        </button>
        <button
          onClick={() => {
            const { state, view } = editor;
            const tr = state.tr.setSelection(NodeSelection.create(state.doc, 0)); // Try 0 or 1
            console.log('Selection after setSelection:', tr.selection.toJSON());
            view.dispatch(tr);
          }}
          className="rounded bg-yellow-500 px-2 py-1 text-white"
          data-testid="select-video"
        >
          Select Video
        </button>
        <button
          onClick={() => editor.commands.updateVideo({ autoplay: true, muted: true })}
          className="rounded bg-green-500 px-2 py-1 text-white"
          data-testid="update-video"
        >
          Update Video
        </button>
      </div>
      <h3 className="mb-2 text-sm font-bold uppercase text-gray-500">Editor Preview</h3>
      <EditorContent editor={editor} className="tiptap-preview" />
      <div className="mt-4 rounded bg-gray-100 p-2 text-xs">
        <h3 className="mb-1 font-bold">Current HTML:</h3>
        <pre className="whitespace-pre-wrap">{editor.getHTML()}</pre>
      </div>
    </div>
  );
};

describe('Video Extension Integration Tests', () => {
  it('should render a video tag with src', () => {
    const content = '<video src="https://www.w3schools.com/html/mov_bbb.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').should(
      'have.attr',
      'src',
      'https://www.w3schools.com/html/mov_bbb.mp4',
    );
  });

  it('should render a video tag with boolean attributes', () => {
    const content = '<video src="video.mp4" autoplay loop muted controls="false"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('video').should('have.attr', 'autoplay');
    cy.get('video').should('have.attr', 'loop');
    cy.get('video').should('have.attr', 'muted');
  });

  it('should render an audio tag when mediaType is audio', () => {
    const audioContent = '<audio src="audio.mp3"></audio>';
    cy.mount(<VideoTestBench initialContent={audioContent} />);

    cy.get('audio').should('have.attr', 'src', 'audio.mp3');
  });

  it('should render an iframe when type is embed', () => {
    // This is tricky because parseHTML for iframe needs to know it's a video-embed
    // For now let's just test if we can render it via content with attributes
    // In a real scenario, we'd use a command.
    const embedContent =
      '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" type="embed"></iframe>';
    cy.mount(<VideoTestBench initialContent={embedContent} />);

    cy.get('.video-container iframe').should(
      'have.attr',
      'src',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
    );
  });

  it('should render with width and alignment', () => {
    const content = '<video src="video.mp4" width="600" align="right"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container')
      .should('have.attr', 'style')
      .and('contain', 'max-width: 600px')
      .and('contain', 'margin: 0px 0px 0px auto');
  });

  it('should insert video via setVideo command', () => {
    cy.mount(<VideoTestBench />);

    cy.get('[data-testid="set-video"]').click();

    cy.get('.video-container video').should(
      'have.attr',
      'src',
      'https://www.w3schools.com/html/mov_bbb.mp4',
    );
  });

  it('should update video attributes via updateVideo command', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Click to select the video
    cy.get('.video-container video').click({ force: true });
    cy.get('[data-testid="update-video"]').click();

    cy.get('.video-container video').should('have.attr', 'autoplay');
    cy.get('.video-container video').should('have.attr', 'muted');
  });

  it('should render track tags for subtitles', () => {
    const content = `
      <video src="video.mp4">
        <track kind="subtitles" src="en.vtt" label="English" srclang="en">
        <track kind="subtitles" src="km.vtt" label="Khmer" srclang="km">
      </video>
    `;
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('video track').should('have.length', 2);
    cy.get('video track').first().should('have.attr', 'label', 'English');
    cy.get('video track').first().should('have.attr', 'srclang', 'en');
  });

  it('should delete the video on backspace when selected', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Focus editor and select the video
    cy.get('.tiptap-preview').find('[contenteditable="true"]').focus();
    cy.get('.video-container video').click({ force: true });

    // Check if it's selected (ProseMirror-selectednode class on the container)
    cy.get('.video-container').should('have.class', 'ProseMirror-selectednode');

    // Press Backspace on the focused editor
    cy.focused().type('{backspace}');

    // Video should be gone
    cy.get('video').should('not.exist');
  });

  it('should maintain aspect ratio and alignment styles', () => {
    const content = '<video src="video.mp4" align="right" width="400"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container').then(($el) => {
      const style = $el.attr('style');
      expect(style).to.contain('padding-bottom: 56.25%'); // 16:9 aspect ratio
      expect(style).to.contain('max-width: 400px');
      expect(style).to.contain('margin: 0px 0px 0px auto'); // right alignment
    });
  });

  it('should apply shrinking style during drag', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Trigger dragstart on the video container
    cy.get('.video-container').trigger('dragstart');

    // Check for 'dragging' class
    cy.get('.video-container').should('have.class', 'dragging');

    // Trigger dragend
    cy.get('.video-container').trigger('dragend');

    // Should NOT have the dragging class anymore
    cy.get('.video-container').should('not.have.class', 'dragging');
  });

  it('should set a custom drag image during dragstart', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container').then(($el) => {
      const el = $el[0];
      const dataTransfer = {
        setDragImage: cy.stub().as('setDragImage'),
        setData: cy.stub(),
        effectAllowed: 'all',
      };

      const event = new DragEvent('dragstart', {
        bubbles: false,
        cancelable: true,
      });

      // Object.defineProperty is needed because dataTransfer is read-only on DragEvent
      Object.defineProperty(event, 'dataTransfer', {
        value: dataTransfer,
      });

      el.dispatchEvent(event);

      cy.get('@setDragImage').should('have.been.called');

      // The first argument should be an element (the clone)
      cy.get('@setDragImage').then((stub: any) => {
        const dragImage = stub.getCall(0).args[0];
        expect(dragImage).to.be.an.instanceOf(HTMLElement);
        expect(dragImage.style.transform).to.contain('scale(0.5)');
      });
    });
  });
});
