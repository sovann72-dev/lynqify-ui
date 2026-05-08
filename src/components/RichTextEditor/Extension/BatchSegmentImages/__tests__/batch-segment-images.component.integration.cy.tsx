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
}: BatchImageGalleryProps) => {
  return (
    <div className="gallery-container p-4 border rounded">
      <div className="flex gap-2 mb-2">
        {images.map((img, index) => (
          <div
            key={img.id}
            data-testid={`image-item-${index}`}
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
        className={`p-2 border ${focusedImageIndex === null ? 'border-blue-500' : 'border-gray-300'}`}
      >
        Add Image
      </button>
    </div>
  );
};

const TestBench = ({
  initialImages = [],
  onAdd,
  onRemove,
  onImageClick,
}: {
  initialImages?: BatchImage[];
  onAdd?: () => void;
  onRemove?: () => void;
  onImageClick?: () => void;
}) => {
  const [editor, setEditor] = React.useState<any>(null);

  React.useEffect(() => {
    const instance = new Editor({
      extensions: [
        Document,
        Text,
        BatchSegmentImagesExtension.configure({
          nodeView: MockGalleryNodeView,
          onAdd: onAdd ? () => onAdd() : undefined,
          onRemove: onRemove ? () => onRemove() : undefined,
          onImageClick: onImageClick ? () => onImageClick() : undefined,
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

  it('should render the gallery with images', () => {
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
    cy.get('[data-testid="image-item-0"]').should('exist').and('contain', 'Image 1');
    cy.get('[data-testid="add-btn"]').should('exist');
  });
});
