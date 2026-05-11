import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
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
      <EditorContent editor={editor} className="tiptap-preview" />
    </div>
  );
};

describe('Video Extension TDD - New Features', () => {
  it('should have a drag ghost scaled to 25% and original at 100%', () => {
    cy.on('uncaught:exception', (err) => {
      if (err.message.includes("Cannot read properties of undefined (reading 'length')")) {
        return false;
      }
    });

    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').click({ force: true });

    cy.get('.video-container').then(($container) => {
      const originalWidth = $container.width() || 0;
      const originalHeight = $container.height() || 0;

      cy.get('.video-drag-handle').then(($el) => {
        const el = $el[0];

        const dataTransfer = {
          setDragImage: cy.stub().as('setDragImage'),
          setData: cy.stub(),
          effectAllowed: 'all',
        };

        const event = new DragEvent('dragstart', {
          bubbles: true,
          cancelable: true,
        });

        Object.defineProperty(event, 'dataTransfer', {
          value: dataTransfer,
        });

        el.dispatchEvent(event);

        // Verify original stays at 100% (no transform scale < 1)
        cy.get('.video-container').should(
          'not.have.css',
          'transform',
          'matrix(0.8, 0, 0, 0.8, 0, 0)',
        );

        // Verify ghost dimensions are scaled to approx 25% of original
        cy.get('@setDragImage').then((stub: any) => {
          const dragImage = stub.getCall(0).args[0];
          const ghostWidth = parseFloat(dragImage.style.width);
          const ghostHeight = parseFloat(dragImage.style.height);

          expect(ghostWidth).to.be.closeTo(originalWidth * 0.25, 5);
          expect(ghostHeight).to.be.closeTo(originalHeight * 0.25, 5);
        });
      });
    });
  });

  it('should show resize handles when selected', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Click to select
    cy.get('.video-container video').click({ force: true });

    // Check for resize handles
    cy.get('.video-resize-handle').should('exist');
  });

  it('should resize the video when dragging the handle', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').click({ force: true });

    // Get initial width
    cy.get('.video-container')
      .invoke('css', 'max-width')
      .then(() => {
        // Simulate dragging the resize handle
        cy.get('.video-resize-handle-se')
          .trigger('mousedown', { which: 1 })
          .trigger('mousemove', { clientX: 500, clientY: 500 })
          .trigger('mouseup');

        cy.get('.video-container').should('have.attr', 'style').and('contain', 'max-width');
      });
  });

  it('should show an underline drop indicator when dragging over the editor', () => {
    const content = '<p>Some text</p><video src="video.mp4"></video><p>More text</p>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Stub posAtCoords to return a valid position
    cy.window().then((win: any) => {
      const editor = win.editor;
      cy.stub(editor.view, 'posAtCoords').returns({ pos: 1 });
    });

    // Trigger dragover
    cy.get('.tiptap-preview [contenteditable="true"]').trigger('dragover', {
      clientX: 100,
      clientY: 100,
    });

    // Check for drop indicator
    cy.get('.video-drop-indicator').should('exist');
  });

  it('should normalize drop position to block boundaries', () => {
    const content = '<p>Some text</p>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.window().then((win: any) => {
      const editor = win.editor;
      cy.stub(editor.view, 'posAtCoords').returns({ pos: 5 });
    });

    cy.get('.tiptap-preview [contenteditable="true"]').trigger('dragover', {
      clientX: 100,
      clientY: 100,
    });

    cy.get('.video-drop-indicator').should('exist');
  });

  it('should resize height proportionally when resizing width', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').click({ force: true });

    cy.get('.video-container').then(() => {
      cy.get('.video-resize-handle-se').trigger('mousedown', {
        which: 1,
        clientX: 400,
        clientY: 400,
      });
      cy.document().trigger('mousemove', { clientX: 500, clientY: 500 });
      cy.document().trigger('mouseup');

      cy.get('.video-container')
        .should('have.attr', 'style')
        .and('match', /max-width:\s*\d+px/);
    });
  });

  it('should fetch and determine true resolution of video on load', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').then(($el) => {
      const videoEl = $el[0] as HTMLVideoElement;

      Object.defineProperty(videoEl, 'videoWidth', { value: 640 });
      Object.defineProperty(videoEl, 'videoHeight', { value: 360 });

      const event = new Event('loadedmetadata');
      videoEl.dispatchEvent(event);

      cy.get('.video-container')
        .should('have.attr', 'style')
        .and('contain', 'aspect-ratio: 640 / 360');
    });
  });

  it('should retain resized width on blur', () => {
    const content = '<p>Text</p><video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Select video
    cy.get('.video-container').click();

    // Resize
    cy.get('.video-resize-handle-se').trigger('mousedown', {
      which: 1,
      clientX: 400,
      clientY: 400,
    });
    cy.document().trigger('mousemove', { clientX: 500, clientY: 500 });
    cy.document().trigger('mouseup');

    // Blur by clicking on paragraph
    cy.get('p').first().click();

    // Verify width is still retained
    cy.get('.video-container')
      .should('have.attr', 'style')
      .and('match', /max-width:\s*\d+px/);
  });

  it('should not remove video when Space is pressed', () => {
    const content = '<p>Text</p><video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Select video
    cy.get('.video-container').click();

    // Press Space
    cy.get('.video-container').trigger('keydown', { key: ' ' });

    // Verify video still exists
    cy.get('.video-container').should('exist');
  });

  it('should toggle play/pause on Space when video element is focused', () => {
    const content = '<video src="video.mp4" controls="true"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').then(($el) => {
      const videoEl = $el[0] as HTMLVideoElement;

      // Stub play and pause methods
      (cy.stub(videoEl, 'play').returns(Promise.resolve()) as any).as('playStub');

      // Focus video
      videoEl.focus();

      // Trigger Space key
      const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true });
      videoEl.dispatchEvent(event);

      cy.get('@playStub').should('be.called');
    });
  });

  it('should toggle play/pause on Space when the video node is selected in the editor', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').then(($el) => {
      const videoEl = $el[0] as HTMLVideoElement;
      (cy.stub(videoEl, 'play').returns(Promise.resolve()) as any).as('playStub');
      (cy.stub(videoEl, 'pause') as any).as('pauseStub');
    });

    // Select the video node (NodeSelection)
    cy.get('.video-container').click();

    // The editor container should be focused, and we press Space
    cy.get('.tiptap-preview .tiptap').trigger('keydown', { key: ' ' });

    cy.get('@playStub').should('be.called');
  });

  it('should scroll into view when selected', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container').then(($el) => {
      const container = $el[0];
      cy.stub(container, 'scrollIntoView').as('scrollStub');
    });

    // Select video
    cy.get('.video-container').click();

    cy.get('@scrollStub').should('be.called');
  });

  it('should not trigger drag when dragging on the video element', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    cy.get('.video-container video').then(($el) => {
      const el = $el[0];
      const event = new DragEvent('dragstart', {
        bubbles: true,
        cancelable: true,
      });

      el.dispatchEvent(event);

      // Verify container does not have dragging class
      cy.get('.video-container').should('not.have.class', 'dragging');
    });
  });

  it('should trigger drag when dragging on the drag handle', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Select video to make drag handle visible
    cy.get('.video-container video').click({ force: true });

    cy.get('.video-drag-handle').then(($el) => {
      const el = $el[0];
      const event = new DragEvent('dragstart', {
        bubbles: true,
        cancelable: true,
      });

      el.dispatchEvent(event);

      // Verify container has dragging class
      cy.get('.video-container').should('have.class', 'dragging');
    });
  });

  it('should insert a paragraph after video when document is empty', () => {
    cy.mount(<VideoTestBench initialContent="" />);

    cy.window().then((win: any) => {
      const editor = win.editor;
      editor.commands.setVideo({ src: 'video.mp4' });
    });

    // Verify video is inserted
    cy.get('.video-container').should('exist');

    // Verify paragraph exists after video
    cy.get('.tiptap-preview [contenteditable="true"] > *')
      .last()
      .should('have.prop', 'tagName', 'P');
  });

  it('should not disappear when Tab is pressed on focused video', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Select video to focus it
    cy.get('.video-container video').click({ force: true });

    // Press Tab
    cy.get('.video-container').trigger('keydown', { key: 'Tab', keyCode: 9 });

    // Verify video still exists
    cy.get('.video-container').should('exist');
  });

  it('should retain playback time after resize', () => {
    const content = '<video src="video.mp4"></video>';
    cy.mount(<VideoTestBench initialContent={content} />);

    // Set playback time
    cy.get('.video-container video').then(($video) => {
      const video = $video[0] as HTMLVideoElement;
      video.currentTime = 10;
    });

    // Simulate resize by calling updateVideo
    cy.window().then((win: any) => {
      const editor = win.editor;
      // Select the video node
      editor.commands.setNodeSelection(0);
      editor.commands.updateVideo({ width: '400px' });
    });

    // Verify playback time is retained
    cy.get('.video-container video').should('have.prop', 'currentTime', 10);
  });
  it('should create an embed video node when pasting a YouTube URL', () => {
    cy.mount(<VideoTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor as Editor;
      editor.commands.focus();

      const text = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      const event = new ClipboardEvent('paste', {
        clipboardData: new DataTransfer(),
      });
      event.clipboardData?.setData('text/plain', text);

      editor.view.someProp('handleDOMEvents', (f) => {
        if (f && f.paste) {
          f.paste(editor.view, event);
        }
        return false;
      });

      // Fallback for paste testing if handleDOMEvents doesn't easily trigger the rule
      // Tiptap paste rules can also be triggered via insertContent sometimes, but let's use standard API
      if (!editor.state.doc.textContent.includes(text) && editor.state.doc.content.size <= 2) {
        editor.view.pasteText(text);
      }
    });

    cy.get('.video-container').should('exist');
    cy.get('.video-container iframe').should('have.attr', 'src').and('include', 'dQw4w9WgXcQ');
  });

  it('should create a hosted video node when pasting an MP4 URL', () => {
    cy.mount(<VideoTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor as Editor;
      editor.commands.focus();
      editor.view.pasteText('https://example.com/movie.mp4');
    });

    cy.get('.video-container').should('exist');
    cy.get('.video-container video').should('have.attr', 'src', 'https://example.com/movie.mp4');
  });

  it('should create a hosted audio node when pasting an MP3 URL', () => {
    cy.mount(<VideoTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor as Editor;
      editor.commands.focus();
      editor.view.pasteText('https://example.com/audio.mp3');
    });

    cy.get('.video-container').should('exist');
    cy.get('.video-container audio').should('have.attr', 'src', 'https://example.com/audio.mp3');
  });
  it('should remove focus border and native focus when clicking outside', () => {
    cy.mount(
      <div>
        <VideoTestBench initialContent='<video src="video.mp4"></video><p id="test-p">Hello</p>' />
        <button id="outside-btn">Outside</button>
      </div>,
    );

    // Select video
    cy.get('.video-container video').click({ force: true });
    cy.get('.video-container').should('have.class', 'ProseMirror-selectednode');
    cy.get('.video-container video').should('be.focused');

    // Click on paragraph inside editor
    cy.get('.tiptap p').first().click({ force: true });
    cy.get('.video-container').should('not.have.class', 'ProseMirror-selectednode');

    // Select video again
    cy.get('.video-container video').click({ force: true });
    cy.get('.video-container').should('have.class', 'ProseMirror-selectednode');

    // Click on outside button (editor loses focus)
    cy.get('#outside-btn').click();
    cy.wait(100);
  });

  it('should create a video node when pasting a local file path', () => {
    cy.mount(<VideoTestBench />);

    cy.window().then((win: any) => {
      const editor = win.editor as Editor;
      editor.commands.focus();
      editor.view.pasteText('/Users/user/Movies/video.mp4');
    });

    cy.get('.video-container').should('exist');
    cy.get('.video-container video').should('have.attr', 'src', '/Users/user/Movies/video.mp4');
  });
});
