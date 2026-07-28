import { useEffect, useMemo, useState } from 'react';

const DEFAULT_BASE_URL = 'http://localhost:8081';

function normalizeImages(images) {
  if (!Array.isArray(images)) return [];

  return images
    .map((item, index) => {
      if (!item) return null;
      if (typeof item === 'string') {
        return { src: item, alt: `Image ${index + 1}` };
      }
      return {
        src: item.src || '',
        alt: item.alt || `Image ${index + 1}`,
      };
    })
    .filter(Boolean);
}

function resolveImageUrl(src) {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('/')) return `${DEFAULT_BASE_URL}${src}`;
  return `${DEFAULT_BASE_URL}/${src.replace(/^\/+/, '')}`;
}

export default function ImageLightbox({
  images,
  altPrefix = 'Image',
  thumbnailStyle = {},
  containerStyle = {},
  thumbnailClassName = '',
}) {
  const normalizedImages = useMemo(() => normalizeImages(images), [images]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [erroredIndexes, setErroredIndexes] = useState(new Set());

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveIndex(null);
        setZoom(1);
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % normalizedImages.length);
        setZoom(1);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + normalizedImages.length) % normalizedImages.length);
        setZoom(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, normalizedImages.length]);

  if (normalizedImages.length === 0) return null;

  const openViewer = (index) => {
    setActiveIndex(index);
    setZoom(1);
    setErroredIndexes(new Set());
  };

  const closeViewer = () => {
    setActiveIndex(null);
    setZoom(1);
    setErroredIndexes(new Set());
  };

  const handleImageError = (index) => {
    setErroredIndexes((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  };

  const moveImage = (direction) => {
    if (normalizedImages.length <= 1) return;
    setActiveIndex((prev) => {
      const nextIndex = (prev + direction + normalizedImages.length) % normalizedImages.length;
      setZoom(1);
      setErroredIndexes(new Set());
      return nextIndex;
    });
  };

  const currentImage = activeIndex === null ? null : normalizedImages[activeIndex];
  const currentImageUrl = currentImage ? resolveImageUrl(currentImage.src) : '';
  const currentImageErrored = activeIndex === null ? false : erroredIndexes.has(activeIndex);

  return (
    <>
      <div className={`image-lightbox-thumbnails ${thumbnailClassName}`.trim()} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px', ...containerStyle }}>
        {normalizedImages.map((item, index) => {
          const itemUrl = resolveImageUrl(item.src);
          const isErrored = erroredIndexes.has(index);
          return (
            <button
              key={`${item.src || item.alt}-${index}`}
              type="button"
              className="image-lightbox-thumbnail-button"
              onClick={() => openViewer(index)}
              aria-label={`Open ${item.alt || `${altPrefix} ${index + 1}`}`}
            >
              {isErrored ? (
                <div
                  style={{
                    width: '90px',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--neutral-border)',
                    borderRadius: '6px',
                    background: 'var(--neutral-light)',
                    color: 'var(--text-secondary)',
                    fontSize: '13px',
                    padding: '8px',
                    textAlign: 'center',
                    ...thumbnailStyle,
                  }}
                >
                  Image unavailable
                </div>
              ) : (
                <img
                  src={itemUrl}
                  alt={item.alt || `${altPrefix} ${index + 1}`}
                  style={{
                    width: '90px',
                    height: '90px',
                    objectFit: 'cover',
                    borderRadius: '6px',
                    border: '1px solid var(--neutral-border)',
                    cursor: 'pointer',
                    ...thumbnailStyle,
                  }}
                  onError={() => handleImageError(index)}
                />
              )}
            </button>
          );
        })}
      </div>

      {activeIndex !== null && currentImage && (
        <div className="image-lightbox-overlay" onClick={closeViewer}>
          <div className="image-lightbox-modal" onClick={(event) => event.stopPropagation()}>
            <div className="image-lightbox-toolbar">
              <div className="image-lightbox-counter">{`${activeIndex + 1} / ${normalizedImages.length}`}</div>
              <div className="image-lightbox-toolbar-controls">
                <button type="button" className="btn btn-secondary image-lightbox-action-btn" onClick={(event) => { event.stopPropagation(); setZoom((prev) => Math.max(prev - 0.25, 0.5)); }}>
                  Zoom Out
                </button>
                <button type="button" className="btn btn-secondary image-lightbox-action-btn" onClick={(event) => { event.stopPropagation(); setZoom(1); }}>
                  Reset
                </button>
                <button type="button" className="btn btn-secondary image-lightbox-action-btn" onClick={(event) => { event.stopPropagation(); setZoom((prev) => Math.min(prev + 0.25, 3)); }}>
                  Zoom In
                </button>
                <button type="button" className="btn btn-danger image-lightbox-action-btn" onClick={(event) => { event.stopPropagation(); closeViewer(); }}>
                  Close
                </button>
              </div>
            </div>

            <div className="image-lightbox-stage">
              {currentImageErrored ? (
                <div className="image-lightbox-placeholder">Image unavailable</div>
              ) : (
                <img
                  src={currentImageUrl}
                  alt={currentImage.alt || `${altPrefix} ${activeIndex + 1}`}
                  className="image-lightbox-image"
                  onError={() => handleImageError(activeIndex)}
                  style={{ transform: `scale(${zoom})` }}
                />
              )}
            </div>

            {normalizedImages.length > 1 && (
              <div className="image-lightbox-footer">
                <button type="button" className="btn btn-secondary" onClick={(event) => { event.stopPropagation(); moveImage(-1); }}>
                  Previous
                </button>
                <button type="button" className="btn btn-secondary" onClick={(event) => { event.stopPropagation(); moveImage(1); }}>
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
