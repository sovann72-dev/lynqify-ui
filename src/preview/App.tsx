import { useState, type FC } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BASE_EXTENSIONS } from '@/components/RichTextEditor/Extension/extensions';

/**
 * App component for previewing Tiptap extensions.
 * Provides a clean interface to test all custom editor functionality.
 */
const App: FC = () => {
  const [content, setContent] = useState<string>(`
<p>Cover Page</p>
<p>
  <strong>Project Title:</strong>
  <em
    >Enhancing Neural Plasticity Through Multi-Modal Interventions in Aging
    Adults: A Randomized Controlled Trial</em
  >
</p>
<p>
  <strong>Principal Investigator (PI):</strong> [Your Name, PhD]<br /><strong
    >Institution:</strong
  >
  [Your University or Research Center]<br /><strong>Funding Mechanism:</strong>
  NIH R01 Research Project Grant<br /><strong>Proposed Project Period:</strong>
  24 months<br /><strong>Total Direct Costs Requested:</strong> [To be
  determined]<br /><strong>Keywords:</strong> Cognitive giaging, nueral
  plasticity, fMRI, EEG, cognitive trianang, physical exercise, nutritional
  supplementation
</p>
<p><strong>Collaborating Institutions:</strong></p>
<ul>
  <li data-style="line-height: inherit">
    <p>[Institution A] – Neuroimaging Core</p>
  </li>
  <li data-style="line-height: inherit">
    <p>[Institution B] – Exercise Physiology Unit</p>
  </li>
  <li data-style="line-height: inherit">
    <p>[Institution C] – Nutrition and Metabolm Laboratory</p>
    <div
      class="video-container"
      style="
        position: relative;
        padding-bottom: 56.25%;
        height: 0px;
        overflow: hidden;
        max-width: 100%;
        margin: 0px auto;
        transition:
          transform 0.2s ease-in-out,
          opacity 0.2s ease-in-out;
      "
    >
      <video
        src="https://stream.mux.com/VcmKA6aqzIzlg3MayLJDnbF55kX00mds028Z65QxvBYaA.m3u8"
        controls="true"
        style="
          position: absolute;
          top: 0px;
          left: 0px;
          width: 100%;
          height: 100%;
          border: 0px;
        "
      ></video>
    </div>
  </li>
</ul>
<p>
  <strong>Contact Information:</strong><br />Email:
  <a
    target="_blank"
    rel="noopener noreferrer nofollow"
    href="mailto:aslam.hafizuddin@example.com"
    >tiptap@example.com</a
  ><br />Phone: +1 777-9999-8888<br />Address: Jl. Merpati No. 24, Kelurahan
  Menteng, Avendix 10340, Pluto
</p>
<p></p>
<p></p>
  `);

  const editor = useEditor({
    extensions: BASE_EXTENSIONS,
    content: content,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
  });

  if (!editor) {
    return null;
  }

  const addVideo = () => {
    const url = prompt('Enter video URL (YouTube, Vimeo, or direct link):');
    if (url) {
      (editor.commands as any).setVideo({ src: url });
    }
  };

  const addImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  return (
    <div className="preview-container">
      <style>{`
        :root {
          --primary: #6366f1;
          --bg-main: #f8fafc;
          --bg-card: #ffffff;
          --text-main: #1e293b;
          --border: #e2e8f0;
        }

        body {
          margin: 0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: var(--bg-main);
          color: var(--text-main);
        }

        .preview-container {
          max-width: 1000px;
          margin: 40px auto;
          padding: 20px;
        }

        header {
          margin-bottom: 32px;
          text-align: center;
        }

        h1 {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }

        .toolbar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          background: var(--bg-card);
          padding: 12px;
          border-radius: 12px 12px 0 0;
          border: 1px solid var(--border);
          border-bottom: none;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        }

        .toolbar button {
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid var(--border);
          background: white;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s;
        }

        .toolbar button:hover {
          background: #f1f5f9;
          border-color: #cbd5e1;
        }

        .toolbar button.active {
          background: #eef2ff;
          color: var(--primary);
          border-color: var(--primary);
        }

        .editor-wrapper {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 0 0 12px 12px;
          min-height: 500px;
          padding: 24px;
          box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        }

        .ProseMirror {
          outline: none;
          min-height: 450px;
        }

        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #adb5bd;
          pointer-events: none;
          height: 0;
        }

        /* Tiptap specific styles */
        .ProseMirror img {
          max-width: 100%;
          height: auto;
          display: block;
        }

        .ProseMirror .video-wrapper {
          position: relative;
          padding-bottom: 56.25%;
          height: 0;
          overflow: hidden;
          margin: 1rem 0;
        }

        .ProseMirror .video-wrapper iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }

        /* Table styles */
        .ProseMirror table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          margin: 0;
          overflow: hidden;
        }

        .ProseMirror td,
        .ProseMirror th {
          min-width: 1em;
          border: 2px solid #ced4da;
          padding: 3px 5px;
          vertical-align: top;
          box-sizing: border-box;
          position: relative;
        }

        .ProseMirror th {
          font-weight: bold;
          text-align: left;
          background-color: #f1f3f5;
        }

        .ProseMirror .selectedCell:after {
          z-index: 2;
          content: "";
          position: absolute;
          left: 0; right: 0; top: 0; bottom: 0;
          background: rgba(200, 200, 255, 0.4);
          pointer-events: none;
        }

        /* Task list styles */
        .ProseMirror ul[data-type="taskList"] {
          list-style: none;
          padding: 0;
        }

        .ProseMirror ul[data-type="taskList"] li {
          display: flex;
          align-items: center;
        }

        .ProseMirror ul[data-type="taskList"] input[type="checkbox"] {
          margin-right: 0.5rem;
          cursor: pointer;
        }

        .stats {
          margin-top: 24px;
          font-size: 14px;
          color: #64748b;
          display: flex;
          justify-content: space-between;
        }

        .content-preview {
          margin-top: 40px;
          background: #1e293b;
          color: #f8fafc;
          padding: 20px;
          border-radius: 12px;
          font-family: monospace;
          font-size: 12px;
          white-space: pre-wrap;
          max-height: 300px;
          overflow-y: auto;
        }
      `}</style>

      <header>
        <h1>Lynqify UI Extensions</h1>
        <p>Interactive preview for custom Tiptap extensions</p>
      </header>

      <div className="toolbar">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'active' : ''}
        >
          Bold
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'active' : ''}
        >
          Italic
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={editor.isActive('heading', { level: 1 }) ? 'active' : ''}
        >
          H1
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive('heading', { level: 2 }) ? 'active' : ''}
        >
          H2
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'active' : ''}
        >
          Bullet List
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'active' : ''}
        >
          Ordered List
        </button>
        <button
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          className={editor.isActive('taskList') ? 'active' : ''}
        >
          Task List
        </button>
        <button
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
        >
          Table
        </button>
        <button onClick={() => (editor.commands as any).indent()}>Indent</button>
        <button onClick={() => (editor.commands as any).outdent()}>Outdent</button>
        <button onClick={addImage}>Image</button>
        <button onClick={addVideo}>Video</button>
        <button onClick={() => editor.chain().focus().undo().run()}>Undo</button>
        <button onClick={() => editor.chain().focus().redo().run()}>Redo</button>
      </div>

      <div className="editor-wrapper">
        <EditorContent editor={editor} />
      </div>

      <div className="stats">
        <span>Characters: {editor.storage.characterCount?.characters?.() ?? 0}</span>
        <span>Words: {editor.storage.characterCount?.words?.() ?? 0}</span>
      </div>

      <div className="content-preview">{content}</div>
    </div>
  );
};

export default App;
