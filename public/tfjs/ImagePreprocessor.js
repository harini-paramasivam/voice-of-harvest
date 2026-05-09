/**
 * Image Preprocessing Module for Crop Disease Detection
 * Handles image loading, resizing, normalization, and tensor preparation
 * Compatible with TensorFlow.js models
 */

export class ImagePreprocessor {
  /**
   * Constructor
   * @param {number} targetSize - Target image size (default 224x224)
   */
  constructor(targetSize = 224) {
    this.targetSize = targetSize;
    this.canvas = null;
    this.ctx = null;
  }

  /**
   * Initialize canvas for image processing
   */
  _ensureCanvas() {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.targetSize;
      this.canvas.height = this.targetSize;
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
      if (!this.ctx) {
        throw new Error('Failed to get canvas 2D context');
      }
    }
  }

  /**
   * Load image from file or URL
   * @param {File | string} imageSource - Image file or URL
   * @returns {Promise<HTMLImageElement>}
   */
  async loadImage(imageSource) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));

      if (imageSource instanceof File) {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target.result;
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(imageSource);
      } else if (typeof imageSource === 'string') {
        img.src = imageSource;
      } else {
        reject(new Error('Invalid image source'));
      }
    });
  }

  /**
   * Resize image to target size using canvas
   * @param {HTMLImageElement} img - Image element
   * @returns {HTMLCanvasElement} Canvas with resized image
   */
  _resizeImage(img) {
    this._ensureCanvas();

    // Calculate aspect ratio and center crop
    const sourceSize = Math.min(img.width, img.height);
    const sourceX = (img.width - sourceSize) / 2;
    const sourceY = (img.height - sourceSize) / 2;

    // Draw centered, square crop
    this.ctx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      this.targetSize,
      this.targetSize
    );

    return this.canvas;
  }

  /**
   * Extract pixel data from canvas
   * @param {HTMLCanvasElement} canvas - Canvas element
   * @returns {Uint8ClampedArray} Pixel data as RGBA values
   */
  _getPixelData(canvas) {
    const imageData = this.ctx.getImageData(0, 0, this.targetSize, this.targetSize);
    return imageData.data;
  }

  /**
   * Normalize pixel values
   * Converts from [0, 255] to [-1, 1] range (ImageNet normalization)
   * @param {number} value - Pixel value (0-255)
   * @returns {number} Normalized value (-1 to 1)
   */
  _normalize(value) {
    // ImageNet normalization: (value / 127.5) - 1.0
    return value / 127.5 - 1.0;
  }

  /**
   * Preprocess image and create tensor
   * Handles: loading -> resizing -> normalization -> tensor conversion
   * @param {File | string} imageSource - Image file or URL
   * @returns {Promise<tf.Tensor4D>} Tensor of shape [1, 224, 224, 3]
   */
  async preprocessImage(imageSource) {
    if (typeof tf === 'undefined') {
      throw new Error('TensorFlow.js not loaded. Include <script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest"></script>');
    }

    try {
      // Load image
      const img = await this.loadImage(imageSource);

      // Resize to target dimensions
      const canvas = this._resizeImage(img);

      // Extract pixel data
      const pixelData = this._getPixelData(canvas);

      // Convert to tensor with shape [224, 224, 3]
      // Extract RGB channels (skip Alpha), normalize, and reshape
      const rgbData = new Float32Array(this.targetSize * this.targetSize * 3);

      for (let i = 0; i < pixelData.length; i += 4) {
        const rgbIndex = (i / 4) * 3;
        // R channel
        rgbData[rgbIndex] = this._normalize(pixelData[i]);
        // G channel
        rgbData[rgbIndex + 1] = this._normalize(pixelData[i + 1]);
        // B channel
        rgbData[rgbIndex + 2] = this._normalize(pixelData[i + 2]);
      }

      // Create tensor and expand batch dimension: [224, 224, 3] -> [1, 224, 224, 3]
      let tensor = tf.tensor3d(rgbData, [this.targetSize, this.targetSize, 3], 'float32');
      tensor = tf.expandDims(tensor, 0);

      console.log(`✅ Image preprocessed: ${tensor.shape}`);
      return tensor;
    } catch (error) {
      console.error('❌ Image preprocessing failed:', error);
      throw error;
    }
  }

  /**
   * Preprocess multiple images
   * @param {File[] | string[]} imageSources - Array of image files or URLs
   * @returns {Promise<tf.Tensor4D>} Batch tensor of shape [N, 224, 224, 3]
   */
  async preprocessImages(imageSources) {
    const tensors = [];
    try {
      for (const source of imageSources) {
        const tensor = await this.preprocessImage(source);
        // Extract the single image from batch [1, 224, 224, 3]
        const imageTensor = tf.squeeze(tensor, 0);
        tensor.dispose();
        tensors.push(imageTensor);
      }

      // Stack into batch
      const batchTensor = tf.stack(tensors);
      console.log(`✅ Batch preprocessed: ${batchTensor.shape}`);
      
      // Dispose individual tensors
      tensors.forEach(t => t.dispose());
      
      return batchTensor;
    } catch (error) {
      // Cleanup on error
      tensors.forEach(t => t.dispose());
      throw error;
    }
  }

  /**
   * Create a preview of preprocessed image (for debugging)
   * @param {File | string} imageSource - Image file or URL
   * @param {HTMLCanvasElement} canvas - Canvas to draw preview on
   */
  async createPreview(imageSource, canvas) {
    const img = await this.loadImage(imageSource);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    canvas.width = this.targetSize;
    canvas.height = this.targetSize;

    const sourceSize = Math.min(img.width, img.height);
    const sourceX = (img.width - sourceSize) / 2;
    const sourceY = (img.height - sourceSize) / 2;

    ctx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      this.targetSize,
      this.targetSize
    );

    console.log(`✅ Preview created on canvas`);
  }
}

/**
 * Utility function to create preprocessor with default settings
 * @returns {ImagePreprocessor}
 */
export function createPreprocessor() {
  return new ImagePreprocessor(224);
}
