import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { NodeSelection } from '@tiptap/pm/state';
import { EditorContent } from '@tiptap/react';
import { Video } from '../video.extension';

const VideoTestBench = ({ initialContent = '' }: { initialContent?: string }) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, Video],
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

    cy.get('video')
      .should('have.attr', 'autoplay')
      .and('have.attr', 'loop')
      .and('have.attr', 'muted');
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
      .and('contain', 'max-width: 600')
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

    cy.get('.video-container video').should('have.attr', 'autoplay').and('have.attr', 'muted');
  });
});
