/**
 * TensorFlow.js Model Manager for Crop Disease Detection
 * Handles model loading, prediction, and result processing
 */

export class DiseasePredictorTFJS {
  /**
   * Constructor
   * @param {string} modelUrl - URL to model.json (e.g., '/static/tfjs_model/model.json')
   * @param {Object} classIndices - Class indices mapping {className: index}
   */
  constructor(modelUrl, classIndices) {
    this.modelUrl = modelUrl;
    this.classIndices = classIndices;
    this.model = null;
    this.classNames = [];
    this.isModelLoaded = false;
    this.confidenceThreshold = 0.30;
    this.temperatureSoftmax = 0.35;
  }

  /**
   * Initialize class names array from indices
   */
  _initializeClassNames() {
    // Convert object to array: {className: idx} -> array indexed by idx
    const maxIdx = Math.max(...Object.values(this.classIndices));
    this.classNames = new Array(maxIdx + 1);

    for (const [className, idx] of Object.entries(this.classIndices)) {
      this.classNames[idx] = className;
    }

    console.log(`✅ Initialized ${this.classNames.length} class names`);
  }

  /**
   * Load TensorFlow.js model from URL
   * @returns {Promise<void>}
   */
  async loadModel() {
    if (this.isModelLoaded) {
      console.warn('⚠️ Model already loaded');
      return;
    }

    try {
      if (typeof tf === 'undefined') {
        throw new Error(
          'TensorFlow.js not loaded. Include: ' +
          '<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest"></script>'
        );
      }

      console.log(`📦 Loading model from ${this.modelUrl}...`);
      
      this.model = await tf.loadLayersModel(this.modelUrl);
      this._initializeClassNames();
      
      // Warmup prediction to initialize GPU/backend
      await this._warmupModel();
      
      this.isModelLoaded = true;
      console.log('✅ Model loaded and ready for inference');
      
      // Log model info
      const summary = this.getModelInfo();
      console.log('📋 Model Info:', summary);

      return summary;
    } catch (error) {
      console.error('❌ Failed to load model:', error);
      this.isModelLoaded = false;
      throw error;
    }
  }

  /**
   * Warmup model with dummy input to initialize backend
   * @private
   * @returns {Promise<void>}
   */
  async _warmupModel() {
    try {
      const dummyInput = tf.zeros([1, 224, 224, 3], 'float32');
      const warmupResult = await this.model.predict(dummyInput);
      
      // Dispose tensors
      dummyInput.dispose();
      if (warmupResult.dispose) warmupResult.dispose();
      
      console.log('✅ Model warmup complete');
    } catch (error) {
      console.warn('⚠️ Warmup failed (non-critical):', error.message);
    }
  }

  /**
   * Get model information
   * @returns {Object} Model metadata
   */
  getModelInfo() {
    if (!this.model) {
      return { error: 'Model not loaded' };
    }

    return {
      loaded: this.isModelLoaded,
      inputShape: this.model.inputShape,
      outputShape: this.model.outputShape,
      totalClasses: this.classNames.length,
      confidenceThreshold: this.confidenceThreshold,
      temperatureSoftmax: this.temperatureSoftmax
    };
  }

  /**
   * Apply temperature scaling to softmax (reduce certainty)
   * @private
   * @param {number[]} logits - Raw model output
   * @param {number} temperature - Temperature value (default 0.35)
   * @returns {number[]} Scaled probabilities
   */
  _temperatureScaling(logits, temperature = this.temperatureSoftmax) {
    // logits = logits / temperature
    const scaled = logits.map(x => x / temperature);
    
    // Apply softmax
    const maxVal = Math.max(...scaled);
    const expValues = scaled.map(x => Math.exp(x - maxVal));
    const sumExp = expValues.reduce((a, b) => a + b, 0);
    
    return expValues.map(x => x / sumExp);
  }

  /**
   * Extract crop and disease from class label
   * Format: "Apple___Scab" or "Bell_Pepper___Bacterial_Spot"
   * @param {string} label - Full class label
   * @returns {Object} {crop, disease}
   */
  _extractCropAndDisease(label) {
    if (!label) return { crop: null, disease: null };

    label = String(label).trim();

    // Try triple underscore split
    if (label.includes('___')) {
      const [crop, disease] = label.split('___');
      return {
        crop: crop.replace(/_/g, ' '),
        disease: disease.replace(/_/g, ' ')
      };
    }

    // Try double underscore split
    if (label.includes('__')) {
      const [crop, disease] = label.split('__');
      return {
        crop: crop.replace(/_/g, ' '),
        disease: disease.replace(/_/g, ' ')
      };
    }

    return { crop: null, disease: null };
  }

  /**
   * Get severity level from confidence score
   * @param {number} confidence - Confidence score (0-1)
   * @returns {string} Severity level (High/Medium/Low)
   */
  _getServerity(confidence) {
    if (confidence >= 0.85) return 'High';
    if (confidence >= 0.60) return 'Medium';
    return 'Low';
  }

  /**
   * Predict disease from image tensor
  * @param {tf.Tensor4D} imageTensor - Tensor of shape [1, 224, 224, 3]
  * @returns {Promise<Object>} Prediction result
  */
  async predict(imageTensor) {
    if (!this.isModelLoaded) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    if (!imageTensor || imageTensor.shape.length !== 4) {
      throw new Error('Invalid tensor shape. Expected [1, 224, 224, 3]');
    }

    try {
      console.log('🔍 Running inference...');
      const startTime = performance.now();

      // Run prediction
      const predictions = this.model.predict(imageTensor);
      
      // Get probabilities
      const probsArray = await predictions.data();
      const probs = Array.from(probsArray);
      predictions.dispose();

      // Apply temperature scaling for calibration
      const calibratedProbs = this._temperatureScaling(probs, this.temperatureSoftmax);

      // Get top predictions
      const bestIdx = calibratedProbs.indexOf(Math.max(...calibratedProbs));
      const confidence = calibratedProbs[bestIdx];
      const label = this.classNames[bestIdx];

      const endTime = performance.now();
      const inferenceTime = (endTime - startTime).toFixed(2);

      console.log(`✅ Inference complete in ${inferenceTime}ms`);

      // Extract crop and disease from label
      const { crop: predictedCrop, disease: predictedDisease } = this._extractCropAndDisease(label);

      // no user crop validation – model is now the single source of truth
      const cropMismatch = false;
      const mismatchMessage = null;

      // Build result object
      const result = {
        success: true,
        prediction: label,
        confidence: parseFloat(confidence.toFixed(4)),
        confidencePercent: (confidence * 100).toFixed(1) + '%',
        predicted_crop: predictedCrop,
        predicted_disease: predictedDisease,
        severity: this._getServerity(confidence),
        crop_mismatch: cropMismatch,
        mismatch_message: mismatchMessage,
        inference_time_ms: parseFloat(inferenceTime),
        all_predictions: this._getTopK(calibratedProbs, 5),
        timestamp: new Date().toISOString()
      };

      console.log('📊 Prediction Result:', result);
      return result;
    } catch (error) {
      console.error('❌ Prediction failed:', error);
      throw error;
    }
  }

  /**
   * Get top K predictions
   * @private
   * @param {number[]} probs - Probability array
   * @param {number} k - Number of top predictions
   * @returns {Array<{class, confidence}>}
   */
  _getTopK(probs, k = 5) {
    const indexed = probs.map((prob, idx) => ({
      class: this.classNames[idx],
      confidence: parseFloat(prob.toFixed(4))
    }));

    return indexed
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, k);
  }

  /**
   * Cleanup: dispose model and tensors
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
      this.model = null;
      this.isModelLoaded = false;
      console.log('✅ Model disposed');
    }
  }
}

/**
 * Create a predictor instance
 * @param {string} modelUrl - URL to model.json
 * @param {Object} classIndices - Class indices mapping
 * @returns {DiseasePredictorTFJS}
 */
export function createPredictor(modelUrl, classIndices) {
  return new DiseasePredictorTFJS(modelUrl, classIndices);
}
