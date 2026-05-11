import * as React from 'react';
import { Editor } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Text from '@tiptap/extension-text';
import { EditorContent } from '@tiptap/react';

import { BatchSegmentImagesExtension } from '../batch-segment-images.extension';
import type { BatchImage, BatchImageGalleryProps } from '../batch-segment-images.types';

// Mock NodeView component for testing
const MockGalleryNodeView = ({
  images,
  focusedImageIndex,
  onAdd,
  onDelete,
  onImageClick,
  maxImageAmount,
}: BatchImageGalleryProps) => {
  const isMaxReached = maxImageAmount !== undefined && images.length >= maxImageAmount;

  return (
    <div className="gallery-container p-4 border rounded">
      <div className="flex gap-2 mb-2">
        {images.map((img, index) => (
          <div
            key={img.id}
            data-testid={`image-item-${index}`}
            data-focused={focusedImageIndex === index}
            className={`p-2 border ${focusedImageIndex === index ? 'border-blue-500' : 'border-gray-300'}`}
            onClick={() => onImageClick?.(img)}
          >
            <span>{img.alt || img.id}</span>
            <button
              data-testid={`delete-btn-${index}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(index);
              }}
              className="ml-2 text-red-500"
            >
              X
            </button>
          </div>
        ))}
      </div>
      <button
        data-testid="add-btn"
        onClick={onAdd}
        disabled={isMaxReached}
        data-focused={focusedImageIndex === null}
        className={`p-2 border ${focusedImageIndex === null ? 'border-blue-500' : 'border-gray-300'} ${isMaxReached ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        Add Image
      </button>
      {isMaxReached && <div data-testid="max-msg">Max reached</div>}
    </div>
  );
};

const TestBench = ({
  initialImages = [],
  onAdd,
  onRemove,
  onImageClick,
  maxImageAmount,
  initialImageRegistry,
}: {
  initialImages?: BatchImage[];
  onAdd?: (params: any) => void;
  onRemove?: (params: any) => void;
  onImageClick?: (params: any) => void;
  maxImageAmount?: number;
  initialImageRegistry?: Map<string, BatchImage[]>;
}) => {
  const [editor, setEditor] = React.useState<Editor | null>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        Document,
        Text,
        BatchSegmentImagesExtension.configure({
          nodeView: MockGalleryNodeView,
          onAdd: onAdd,
          onRemove: onRemove,
          onImageClick: onImageClick,
          maxImageAmount,
          initialImageRegistry,
        }),
      ],
      content: '',
    });

    setEditor(instance);

    return () => {
      instance.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insertedRef = React.useRef(false);

  React.useEffect(() => {
    if (editor && initialImages.length > 0 && !insertedRef.current) {
      insertedRef.current = true;
      editor.commands.insertBatchImages({
        batchId: 'test-batch',
        images: initialImages,
      });
    }
  }, [editor, initialImages]);

  if (!editor) return null;

  return (
    <div className="p-4">
      <EditorContent editor={editor} />
      <div data-testid="selection-pos" className="hidden">
        {editor.state.selection.from}
      </div>
    </div>
  );
};

describe('BatchSegmentImages Integration Tests', () => {
  const canvas = document.createElement('canvas');
  canvas.width = 10;
  canvas.height = 10;
  const mockImageDataUrl = canvas.toDataURL();
  it('dummy test to warm up', () => {
    const images: BatchImage[] = [{ id: '1', src: mockImageDataUrl, alt: 'Image 1' }];
    cy.mount(<TestBench initialImages={images} />);
    cy.wait(2000);
  });

  it('should handle click on image and buttons', () => {
    const onAdd = cy.stub().as('onAdd');
    const onImageClick = cy.stub().as('onImageClick');
    const onRemove = cy.stub().as('onRemove');

    const images: BatchImage[] = [{ id: '1', src: mockImageDataUrl, alt: 'Image 1' }];

    cy.mount(
      <TestBench
        initialImages={images}
        onAdd={onAdd}
        onImageClick={onImageClick}
        onRemove={onRemove}
      />,
    );

    cy.wait(1000);
    cy.get('.gallery-container').should('exist').click();
    cy.get('[data-testid="image-item-0"]').click();
    cy.get('@onImageClick').should('have.been.called');

    cy.get('[data-testid="add-btn"]').click();
    cy.get('@onAdd').should('have.been.called');

    cy.get('[data-testid="delete-btn-0"]').click();
    cy.get('@onRemove').should('have.been.called');
  });

  it('should navigate with keyboard arrows', () => {
    const images: BatchImage[] = [
      { id: '1', src: mockImageDataUrl, alt: 'Image 1' },
      { id: '2', src: mockImageDataUrl, alt: 'Image 2' },
    ];

    cy.mount(<TestBench initialImages={images} />);

    // Click to focus node
    cy.get('.gallery-container').click();

    // Verify initial focus (should be null or based on implementation)
    // The implementation says: "Enter from right → start at add button (null), enter from left → start at first image (0)"
    // When clicking, it resets focus to null (line 398).
    cy.get('[data-testid="add-btn"]').should('have.class', 'border-blue-500');

    // Press ArrowLeft to go to last image (index 1)
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowLeft' });
    cy.get('[data-testid="image-item-1"]').should('have.class', 'border-blue-500');

    // Press ArrowLeft to go to first image (index 0)
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowLeft' });
    cy.get('[data-testid="image-item-0"]').should('have.class', 'border-blue-500');

    // Press ArrowRight to go to second image (index 1)
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowRight' });
    cy.get('[data-testid="image-item-1"]').should('have.class', 'border-blue-500');

    // Press ArrowRight to go to add button (null)
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowRight' });
    cy.get('[data-testid="add-btn"]').should('have.class', 'border-blue-500');
  });

  it('should trigger actions with Space key', () => {
    const onAdd = cy.stub().as('onAdd');
    const onImageClick = cy.stub().as('onImageClick');
    const images: BatchImage[] = [{ id: '1', src: mockImageDataUrl, alt: 'Image 1' }];

    cy.mount(<TestBench initialImages={images} onAdd={onAdd} onImageClick={onImageClick} />);

    // Click to focus node
    cy.get('.gallery-container').should('exist').click();

    // By default, focus is on Add button (null)
    cy.get('[data-testid="add-btn"]').should('have.class', 'border-blue-500');

    // Press Space to trigger onAdd
    cy.get('.gallery-container').trigger('keydown', { key: ' ' });
    cy.get('@onAdd').should('have.been.called');

    // Navigate to first image
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowLeft' });
    cy.get('[data-testid="image-item-0"]').should('have.class', 'border-blue-500');

    // Press Space to trigger onImageClick
    cy.get('.gallery-container').trigger('keydown', { key: ' ' });
    cy.get('@onImageClick').should('have.been.called');
  });

  it('should exit the gallery with keyboard arrows', () => {
    const images: BatchImage[] = [{ id: '1', src: mockImageDataUrl, alt: 'Image 1' }];

    // We need an editor with text around the gallery to verify exit
    const TestBenchWithSurroundings = () => {
      const [editor, setEditor] = React.useState<Editor | null>(null);

      React.useEffect(() => {
        const instance = new Editor({
          extensions: [
            Document,
            Text,
            BatchSegmentImagesExtension.configure({
              nodeView: MockGalleryNodeView,
              onAdd: () => {},
            }),
          ],
          content: '<p>Before</p><p>After</p>',
        });

        setEditor(instance);

        return () => {
          instance.destroy();
        };
      }, []);

      const insertedRef = React.useRef(false);

      React.useEffect(() => {
        if (editor && !insertedRef.current) {
          insertedRef.current = true;
          // Insert between paragraphs
          editor.commands.insertBatchImages({
            batchId: 'test-batch',
            images: images,
          });
        }
      }, [editor]);

      if (!editor) return null;

      return (
        <div className="p-4">
          <EditorContent editor={editor} />
          <div data-testid="selection-pos" className="hidden">
            {editor.state.selection.from}
          </div>
        </div>
      );
    };

    cy.mount(<TestBenchWithSurroundings />);

    cy.wait(1000);

    // Initial position should be at start of first paragraph (1)
    // After insertion, gallery is at pos 8 (p size 7 + 1)
    // After click, selection is at 8
    cy.get('.gallery-container').click();

    // Verify initial focus on Add button (null)
    cy.get('[data-testid="add-btn"]').should('have.attr', 'data-focused', 'true');

    // Press ArrowRight to exit right
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowRight' });

    // Node should lose focus
    cy.get('.gallery-container').should('not.have.class', 'ProseMirror-selectednode');

    // Re-focus node
    cy.get('.gallery-container').click();
    cy.get('[data-testid="add-btn"]').should('have.attr', 'data-focused', 'true');

    // Go to first image
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowLeft' });
    cy.get('[data-testid="image-item-0"]').should('have.attr', 'data-focused', 'true');

    // Press ArrowLeft to exit left
    cy.get('.gallery-container').trigger('keydown', { key: 'ArrowLeft' });

    // Node should lose focus
    cy.get('.gallery-container').should('not.have.class', 'ProseMirror-selectednode');
  });

  it('should respect maxImageAmount', () => {
    const images: BatchImage[] = [
      { id: '1', src: mockImageDataUrl, alt: 'Image 1' },
      { id: '2', src: mockImageDataUrl, alt: 'Image 2' },
    ];

    cy.mount(<TestBench initialImages={images} maxImageAmount={2} />);

    cy.wait(1000);
    cy.get('[data-testid="add-btn"]').should('be.disabled');
    cy.get('[data-testid="max-msg"]').should('exist').and('contain', 'Max reached');
  });

  it('should use initialImageRegistry if provided', () => {
    const images: BatchImage[] = [{ id: 'reg-1', src: mockImageDataUrl, alt: 'Registry Image' }];
    const registry = new Map<string, BatchImage[]>();
    registry.set('reg-batch', images);

    const TestBenchWithRegistry = () => {
      const [editor, setEditor] = React.useState<Editor | null>(null);

      React.useEffect(() => {
        const instance = new Editor({
          extensions: [
            Document,
            Text,
            BatchSegmentImagesExtension.configure({
              nodeView: MockGalleryNodeView,
              initialImageRegistry: registry,
            }),
          ],
          content: '',
        });

        setEditor(instance);

        return () => {
          instance.destroy();
        };
      }, []);

      const insertedRef = React.useRef(false);

      React.useEffect(() => {
        if (editor && !insertedRef.current) {
          insertedRef.current = true;
          // Insert the node with the batchId from registry
          editor.commands.insertContent({
            type: 'batchSegmentImages',
            attrs: {
              batchId: 'reg-batch',
              images: [], // Images should be pulled from registry
            },
          });
        }
      }, [editor]);

      if (!editor) return null;

      return (
        <div className="p-4">
          <EditorContent editor={editor} />
        </div>
      );
    };

    cy.mount(<TestBenchWithRegistry />);

    cy.wait(1000);
    cy.get('[data-testid="image-item-0"]').should('exist').and('contain', 'Registry Image');
  });
});
