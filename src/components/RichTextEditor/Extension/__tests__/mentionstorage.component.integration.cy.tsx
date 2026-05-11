import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { CustomParagraph } from '../custom-paragraph.extension';
import { MentionStorage } from '../mentionstorage.extension';

const StorageTestBench = () => {
  const [editor, setEditor] = React.useState<Editor | null>(null);
  const [storageData, setStorageData] = React.useState<any>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [Document, Text, CustomParagraph, MentionStorage],
      content: '<p>Storage Test</p>',
      onUpdate: ({ editor }) => {
        setStorageData({ ...editor.storage.MentionStorage });
      },
      onCreate: ({ editor }) => {
        setStorageData({ ...editor.storage.MentionStorage });
      },
    });

    setEditor(instance);

    return () => {
      instance.destroy();
    };
  }, []);

  if (!editor) return null;

  return (
    <div className="bg-white p-4">
      <h3 className="mb-2 text-sm font-bold uppercase text-gray-500">Storage Preview</h3>
      <div data-testid="storage-data">{JSON.stringify(storageData)}</div>
      <button
        data-testid="update-storage-btn"
        onClick={() => {
          editor.storage.MentionStorage.suggestions = [{ id: 1, label: 'Test' }];
          setStorageData({ ...editor.storage.MentionStorage });
        }}
        className="mt-2 rounded bg-blue-500 p-1 text-white text-xs"
      >
        Update Storage
      </button>
    </div>
  );
};

describe('MentionStorage Integration Tests', () => {
  it('should initialize MentionStorage with default values', () => {
    cy.mount(<StorageTestBench />);
    cy.get('[data-testid="storage-data"]').should('contain', '{"suggestions":[]}');
  });

  it('should allow updating MentionStorage values', () => {
    cy.mount(<StorageTestBench />);
    cy.get('[data-testid="update-storage-btn"]').click();
    cy.get('[data-testid="storage-data"]').should(
      'contain',
      '{"suggestions":[{"id":1,"label":"Test"}]}',
    );
  });
});
