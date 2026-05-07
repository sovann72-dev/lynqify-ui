import * as React from 'react';

interface BatchImage {
  id: string;
  src: string;
  alt?: string;
  title?: string;
}

interface BatchImageGalleryProps {
  batchId: string;
  images: BatchImage[];
  maxImageAmount?: number;
  height?: number;
  focusedImageIndex: number | null;
  onAdd: () => void;
  onDelete: (index: number) => void;
  onImageClick: (image: BatchImage) => void;
}

const BatchImageGalleryNodeView: React.FC<BatchImageGalleryProps> = ({
  images,
  onAdd,
  onDelete,
  onImageClick,
  focusedImageIndex,
}) => {
  return (
    <div
      className="batch-image-gallery"
      style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '8px' }}
    >
      {images.map((image, index) => (
        <div
          key={image.id}
          style={{
            position: 'relative',
            border: focusedImageIndex === index ? '2px solid blue' : '2px solid transparent',
            cursor: 'pointer',
          }}
          onClick={() => onImageClick(image)}
        >
          <img
            src={image.src}
            alt={image.alt}
            style={{ width: '80px', height: '80px', objectFit: 'cover' }}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(index);
            }}
            style={{ position: 'absolute', top: 0, right: 0 }}
          >
            ×
          </button>
        </div>
      ))}
      <button onClick={onAdd} style={{ width: '80px', height: '80px' }}>
        +
      </button>
    </div>
  );
};

export default BatchImageGalleryNodeView;
