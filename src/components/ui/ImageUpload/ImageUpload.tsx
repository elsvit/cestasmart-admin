import React, { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import { CloudDownload, CloudUpload, Delete, Download } from '@mui/icons-material';
import { imageStorageKind, serverService } from '~/services/server';
import { DISH_IMAGES_BUCKET } from '~/constants/config';
import { resolveDisplayImageUrl } from '~/hooks/useResolvedImageUrl';

interface ImageUploadProps {
  onImageUploaded: (imageUrl: string) => void;
  onImageDeleted?: () => void;
  currentImageUrl?: string;
  id?: string;
  imageTypeLabel?: string;
  bucket?: string;
  disabled?: boolean;
  onProcessedImageChange?: (
    processedImage: { imageFile: File; originalSize: number; imageSize: number } | null
  ) => void; // Add this
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUploaded,
  onImageDeleted,
  currentImageUrl,
  id,
  imageTypeLabel,
  bucket = DISH_IMAGES_BUCKET,
  disabled = false,
  onProcessedImageChange, // Add this
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(currentImageUrl || null);
  const [processedImage, setProcessedImage] = useState<{
    imageFile: File;
    originalSize: number;
    imageSize: number;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingToBucket, setIsSavingToBucket] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    if (!currentImageUrl) {
      if (!processedImage) {
        setUploadedImageUrl(null);
      }
      return;
    }

    if (currentImageUrl.startsWith('blob:') || processedImage) {
      return;
    }

    resolveDisplayImageUrl(currentImageUrl)
      .then(url => {
        if (!cancelled) {
          setUploadedImageUrl(url || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUploadedImageUrl(
            currentImageUrl.includes('cestasmart/') ? null : currentImageUrl
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentImageUrl, processedImage]);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Compress image to 100KB
      const imageCompression = (await import('browser-image-compression')).default;
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 0.09, // 90KB
        maxWidthOrHeight: 1024,
        useWebWorker: true,
      });

      // Create a local blob URL for display
      const imageBlobUrl = URL.createObjectURL(compressedFile);
      setUploadedImageUrl(imageBlobUrl);

      // Store the processed image for later saving
      const processedImageData = {
        imageFile: compressedFile,
        originalSize: file.size,
        imageSize: compressedFile.size,
      };
      setProcessedImage(processedImageData);

      console.log('DEBUG: ImageUpload - processedImageData:', processedImageData);
      console.log('DEBUG: ImageUpload - calling onProcessedImageChange');

      // Notify parent about the processed image
      onProcessedImageChange?.(processedImageData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveImages = async () => {
    if (!processedImage) return;

    setIsSaving(true);
    try {
      // Save image to Mac
      await serverService.saveFileToMac(processedImage.imageFile, `Downloads/${bucket}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save image');
    } finally {
      setIsSaving(false);
    }
  };

  const uploadImageToBucket = async ({
    file,
    path,
    bucket,
  }: {
    file: File;
    bucket: string;
    path: string;
  }) => {
    try {
      const uploaded = await serverService.uploadImage({
        file,
        path,
        bucket,
        options: {
          upsert: true,
          cacheControl: '5',
        },
      });

      setUploadedImageUrl(uploaded.url);

      const storedPath = uploaded.path.startsWith('cestasmart/') ? uploaded.path : uploaded.url;
      onImageUploaded(storedPath);

      // Clear processed image after successful upload
      setProcessedImage(null);
      onProcessedImageChange?.(null);
    } catch (err) {
      throw err; // Re-throw to be handled by caller
    }
  };

  const handleSaveToBucket = async () => {
    if (!processedImage || !id) return;
    setIsSavingToBucket(true);
    try {
      // Upload image to the Bucket with ID as filename
      const imageFileName = `${id}.jpg`;

      // Check if image already exists
      const imageExists = await serverService.checkImageExists({
        path: imageFileName,
        bucket,
      });

      if (imageExists) {
        // Use window.confirm for confirmation
        const confirmed = window.confirm(
          `Image ${imageFileName} already exists in ${bucket}. Do you want to replace it? (Doesn't work yet)`
        );
        if (!confirmed) {
          setIsSavingToBucket(false);
          return;
        }

        // If confirmed, delete existing image first, then upload new one
        await serverService.deleteImage({ path: imageFileName, bucket });

        // Add 3 second delay before uploading
        await new Promise(resolve => setTimeout(resolve, 3000)); // TODO remove this later
      }

      // Upload the image
      await uploadImageToBucket({
        file: processedImage.imageFile,
        path: imageFileName,
        bucket,
      });
    } catch (err) {
      console.error('Bucket upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload to Bucket');
    } finally {
      setIsSavingToBucket(false);
    }
  };

  // Remove confirm replace handlers since we're using window.confirm
  // const handleConfirmReplace = async () => {
  //   if (!pendingImageData) return;
  //   setShowConfirmDialog(false);
  //   setIsSavingToBucket(true);
  //   try {
  //     await serverService.deleteImage(pendingImageData.fileName);
  //     await uploadImageToBucket(pendingImageData.imageFile, pendingImageData.fileName);
  //   } catch (err) {
  //     console.error('Error replacing image:', err);
  //     setError(err instanceof Error ? err.message : 'Failed to replace image');
  //   } finally {
  //     setIsSavingToBucket(false);
  //     setPendingImageData(null);
  //   }
  // };

  // const handleCancelReplace = () => {
  //   setShowConfirmDialog(false);
  //   setPendingImageData(null);
  //   setIsSavingToBucket(false);
  // };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    if (dropZoneRef.current) {
      dropZoneRef.current.style.borderColor = '#1976d2';
      dropZoneRef.current.style.backgroundColor = '#f3f6f9';
    }
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    if (dropZoneRef.current) {
      dropZoneRef.current.style.borderColor = '#ccc';
      dropZoneRef.current.style.backgroundColor = 'transparent';
    }
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();

    if (dropZoneRef.current) {
      dropZoneRef.current.style.borderColor = '#ccc';
      dropZoneRef.current.style.backgroundColor = 'transparent';
    }

    const files = event.dataTransfer.files;
    if (files.length > 0) {
      await handleFileSelect(files[0]);
    }
  };

  const handleDeleteImage = async () => {
    if (!uploadedImageUrl) return;

    try {
      if (uploadedImageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(uploadedImageUrl);
      } else {
        await serverService.deleteImage({ path: uploadedImageUrl, bucket });
      }

      setUploadedImageUrl(null);
      setProcessedImage(null);
      onImageDeleted?.();

      // Clear processed image after deletion
      setProcessedImage(null);
      onProcessedImageChange?.(null);
    } catch (err) {
      console.error('DEBUG: Image deletion failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete image');
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <Box>
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        disabled={disabled}
      />

      <Box
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          border: '2px dashed #ccc',
          borderRadius: 2,
          p: 3,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1,
          transition: 'all 0.2s ease',
          '&:hover': {
            borderColor: '#1976d2',
            backgroundColor: '#f3f6f9',
          },
        }}
        onClick={disabled ? undefined : openFileDialog}
      >
        {isUploading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={40} />
            <Typography>Processing image...</Typography>
          </Box>
        ) : uploadedImageUrl ? (
          <Box>
            <img
              src={uploadedImageUrl}
              alt={`Uploaded ${imageTypeLabel || 'image'}`}
              style={{
                maxWidth: '100%',
                maxHeight: '200px',
                borderRadius: '8px',
                marginBottom: '16px',
              }}
            />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant='outlined'
                startIcon={<CloudUpload />}
                onClick={e => {
                  e.stopPropagation();
                  openFileDialog();
                }}
                disabled={disabled}
              >
                Change Image
              </Button>
              {processedImage && (
                <>
                  <Button
                    variant='contained'
                    color='primary'
                    startIcon={<Download />}
                    onClick={e => {
                      e.stopPropagation();
                      handleSaveImages();
                    }}
                    disabled={disabled || isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save to Mac'}
                  </Button>
                  <Button
                    variant='contained'
                    color='secondary'
                    startIcon={<CloudDownload />}
                    onClick={e => {
                      e.stopPropagation();
                      handleSaveToBucket();
                    }}
                    disabled={disabled || isSavingToBucket || !id}
                  >
                    {isSavingToBucket ? 'Uploading...' : 'Save to Bucket'}
                  </Button>
                </>
              )}
              <Button
                variant='outlined'
                color='error'
                startIcon={<Delete />}
                onClick={e => {
                  e.stopPropagation();
                  handleDeleteImage();
                }}
                disabled={disabled}
              >
                Delete
              </Button>
            </Box>
            {processedImage && (
              <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant='body2' color='textSecondary'>
                  <strong>Image processed:</strong>
                  <br />
                  Original: {(processedImage.originalSize / 1024).toFixed(1)}KB
                  <br />
                  Compressed: {(processedImage.imageSize / 1024).toFixed(1)}KB
                  <br />
                  Destination: cestasmart/{imageStorageKind(bucket)}/
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CloudUpload sx={{ fontSize: 48, color: '#666' }} />
            <Typography variant='h6' color='textSecondary'>
              Drop an image here or click to browse
            </Typography>
            <Typography variant='body2' color='textSecondary'>
              Supports: JPG, PNG, GIF, WebP (compressed to 100KB)
            </Typography>
          </Box>
        )}
      </Box>

      {error && (
        <Alert severity='error' sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {/* Remove the custom Confirm dialog since we're using window.confirm */}
      {/* {showConfirmDialog && (
        <Confirm
          isOpen={showConfirmDialog}
          onClose={handleCancelReplace}
          onSubmit={handleConfirmReplace}
          title='Image Already Exists'
          message={`An image with the filename "${pendingImageData?.fileName}" already exists in the Bucket. Do you want to replace it with the new image?`}
          submitText='Replace'
          cancelText='Cancel'
        />
      )} */}
    </Box>
  );
};

export default ImageUpload;
