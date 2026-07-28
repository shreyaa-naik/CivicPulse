import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Image as ImageIcon, ZoomIn } from 'lucide-react';
import { colors, spacing, borderRadius, shadows, typography } from '../../styles/designSystem';

const ImageUpload = ({
  images = [],
  onImagesChange,
  maxImages = 5,
  maxSize = 5 * 1024 * 1024, // 5MB
  accept = 'image/*',
  className = '',
  style = {},
  ...props
}) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files) => {
    const newImages = [...images];
    const fileArray = Array.from(files);

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      
      if (newImages.length >= maxImages) {
        alert(`Maximum ${maxImages} images allowed`);
        break;
      }

      if (file.size > maxSize) {
        alert(`File ${file.name} is too large. Maximum size is ${maxSize / 1024 / 1024}MB`);
        continue;
      }

      if (!file.type.startsWith('image/')) {
        alert(`File ${file.name} is not an image`);
        continue;
      }

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        newImages.push({
          id: Date.now() + Math.random(),
          file: file,
          preview: reader.result,
          name: file.name,
        });
        
        if (onImagesChange) {
          onImagesChange(newImages);
        }
      };
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  const removeImage = (id) => {
    const newImages = images.filter((img) => img.id !== id);
    if (onImagesChange) {
      onImagesChange(newImages);
    }
  };

  return (
    <div style={{ ...style }} className={className} {...props}>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      {/* Upload Area */}
      {images.length < maxImages && (
        <motion.div
          onClick={onButtonClick}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          style={{
            border: `2px dashed ${dragActive ? colors.primary[600] : colors.neutral[300]}`,
            borderRadius: borderRadius.lg,
            padding: spacing['2xl'],
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: dragActive ? colors.primary[50] : colors.neutral[50],
            transition: 'all 0.2s',
          }}
        >
          <Upload
            size={48}
            color={dragActive ? colors.primary[600] : colors.neutral[400]}
            style={{ marginBottom: spacing.md }}
          />
          <p
            style={{
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.medium,
              color: colors.neutral[700],
              margin: 0,
              marginBottom: spacing.xs,
            }}
          >
            Click to upload or drag and drop
          </p>
          <p
            style={{
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.sm,
              color: colors.neutral[500],
              margin: 0,
            }}
          >
            PNG, JPG, GIF up to {maxSize / 1024 / 1024}MB (max {maxImages} images)
          </p>
        </motion.div>
      )}

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: spacing.md,
            marginTop: spacing.md,
          }}
        >
          {images.map((image) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                position: 'relative',
                borderRadius: borderRadius.md,
                overflow: 'hidden',
                boxShadow: shadows.sm,
                aspectRatio: '1',
              }}
            >
              <img
                src={image.preview}
                alt={image.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />

              {/* Remove Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(image.id);
                }}
                style={{
                  position: 'absolute',
                  top: spacing.xs,
                  right: spacing.xs,
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  color: 'white',
                  border: 'none',
                  borderRadius: borderRadius.full,
                  width: '28px',
                  height: '28px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.status.error;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                }}
              >
                <X size={16} />
              </button>

              {/* Image Info */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  color: 'white',
                  padding: spacing.sm,
                  fontSize: typography.fontSize.xs,
                  fontFamily: typography.fontFamily,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {image.name}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
