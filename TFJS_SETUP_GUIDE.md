# TensorFlow.js Offline Crop Disease Detection - Complete Setup Guide

## Overview

This guide explains how to set up offline, browser-based crop disease prediction using TensorFlow.js. The model runs completely in the browser after initial load, requiring no server calls for inference.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                         │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐   │
│  │           offline.html (Main UI)                     │   │
│  └──────────────────────────────────────────────────────┘   │
│           ↓                      ↓                            │
│  ┌──────────────────────  ────────────────────────┐         │
│  │ ImagePreprocessor.js  │ DiseasePredictorTFJS.js│         │
│  │ (Image prep)          │ (Local inference)      │         │
│  └──────────────────────  ────────────────────────┘         │
│           ↓                        ↓                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         TensorFlow.js Library (WebGL/WASM)           │   │
│  └──────────────────────────────────────────────────────┘   │
│           ↓                                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │    Model Files (model.json + weight shards)          │   │
│  │    Class Indices (JSON)                              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
           ↑ Initial Load (One-Time)
           │
     ┌─────────────┐
     │ Flask Server│ (Serves model files only)
     │  /static/   │
     └─────────────┘
```

## File Structure

```
crop-disease-app/
├── backend/
│   ├── Models/
│   │   └── best_model_saved/          # Original SavedModel
│   ├── app.py                         # Flask backend
│   ├── class_indices.json             # Class labels
│   ├── flask_tfjs_config.py           # TensorFlow.js serving config
│   └── tools/
│       └── convert_model_to_tfjs.py   # Conversion script
│
├── public/
│   ├── tfjs/                          # TensorFlow.js modules
│   │   ├── ImagePreprocessor.js       # Image preprocessing
│   │   └── DiseasePredictorTFJS.js    # Model & prediction logic
│   └── offline.html                   # Main UI (offline capable)
│
└── static/
    ├── tfjs_model/                    # Generated TensorFlow.js model
    │   ├── model.json                 # Model architecture
    │   ├── group1-shard1of*.bin       # Weight shards
    │   └── ...
    └── class_indices.json             # Copy of class labels
```

## Step-by-Step Setup

### Step 1: Install Dependencies

```bash
# In your virtual environment
pip install tensorflowjs tensorflow

# tensorflowjs: For model conversion
# tensorflow: For loading SavedModel
```

### Step 2: Convert SavedModel to TensorFlow.js Format

```bash
# Run the conversion script
python tools/convert_model_to_tfjs.py

# Output:
# ✅ Model converted successfully!
#    Location: static/tfjs_model/
#    Files: model.json, group1-shard*.bin, ...
# ✅ Class indices copied to: static/class_indices.json
```

**What the script does:**
- Loads your SavedModel from `backend/Models/best_model_saved/`
- Converts to TensorFlow.js format (JSON + binary shards)
- Validates the conversion
- Copies class_indices.json to static folder for frontend access
- Reports model size and file count

**Expected output files:**
- `static/tfjs_model/model.json` (~100 KB) - Model architecture
- `static/tfjs_model/group1-shard1of4.bin` (variable) - Weight shards
- `static/tfjs_model/group1-shard*.bin` - More weight shards
- `static/class_indices.json` - Class labels mapping

### Step 3: Configure Flask App Integration

Add these lines to your `backend/app.py`:

```python
# At the top, add imports
import os
import json
from flask_tfjs_config import setup_tfjs_serving

# After creating Flask app instance
app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Setup TensorFlow.js serving routes
setup_tfjs_serving(app, BASE_DIR)

# Now these routes are available:
# GET /static/tfjs_model/model.json
# GET /static/tfjs_model/*.bin
# GET /static/class_indices.json
# GET /api/tfjs/model-info
# GET /api/tfjs/verify
```

### Step 4: Verify Model Setup

```bash
# Start Flask server
python app.py

# Test endpoints
curl http://localhost:5000/api/tfjs/verify

# Expected response:
# {
#   "status": "ready",
#   "checks": {
#     "model_directory_exists": true,
#     "model_json_exists": true,
#     "class_indices_exists": true,
#     "files_in_model_dir": ["model.json", "group1-shard*.bin", ...]
#   },
#   "message": "Model is ready for offline prediction"
# }
```

### Step 5: Access Offline Prediction UI

Open your browser:

```
http://localhost:5000/offline.html
```

**For development, ensure CORS is enabled:**
```python
from flask_cors import CORS
CORS(app)
```

## Usage

### Basic HTML Integration

```html
<!-- Include TensorFlow.js -->
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.11.0/dist/tf.min.js"></script>

<!-- Use modules -->
<script type="module">
  import { ImagePreprocessor } from '/tfjs/ImagePreprocessor.js';
  import { DiseasePredictorTFJS } from '/tfjs/DiseasePredictorTFJS.js';
  
  // Initialize
  const preprocessor = new ImagePreprocessor(224);
  const predictor = new DiseasePredictorTFJS(
    '/static/tfjs_model/model.json',
    classIndices
  );
  
  // Load model
  await predictor.loadModel();
  
  // Preprocess image
  const imageTensor = await preprocessor.preprocessImage(imageFile);
  
  // Predict (crop argument no longer required)
  const result = await predictor.predict(imageTensor);
  
  // Cleanup
  imageTensor.dispose();
</script>
```

### Example Prediction Result

```javascript
{
  "success": true,
  "prediction": "Apple___Scab",
  "confidence": 0.8945,
  "confidencePercent": "89.45%",
  "predicted_crop": "Apple",
  "predicted_disease": "Scab",
  "severity": "High",
  "crop_mismatch": false,
  "mismatch_message": null,
  "selected_crop": "Apple",
  "inference_time_ms": 284.5,
  "all_predictions": [
    { "class": "Apple___Scab", "confidence": 0.8945 },
    { "class": "Tomato___Late_Blight", "confidence": 0.0623 },
    { "class": "Bell_Pepper___Healthy", "confidence": 0.0312 },
    ...
  ],
  "timestamp": "2026-02-26T10:30:45.123Z"
}
```

## Image Preprocessing Details

The `ImagePreprocessor` class handles:

1. **Image Loading** - From File or URL
2. **Aspect Ratio Preservation** - Center crop to square
3. **Resizing** - To 224×224 pixels
4. **Normalization** - ImageNet standard: `(value / 127.5) - 1.0`
5. **Tensor Creation** - Shape [1, 224, 224, 3] (batch, height, width, channels)

### Preprocessing Code Example

```javascript
// Single image
const imageTensor = await preprocessor.preprocessImage(imageFile);

// Multiple images (batch)
const batchTensor = await preprocessor.preprocessImages([img1, img2, img3]);

// Preview (debug)
await preprocessor.createPreview(imageFile, canvasElement);
```

## Model Loading & Inference

The `DiseasePredictorTFJS` class handles:

1. **Model Loading** - From TensorFlow.js format
2. **Warmup** - Initialize GPU/backend
3. **Inference** - Forward pass through network
4. **Temperature Scaling** - Calibrate confidence scores
5. **Crop & Disease Extraction** - Parse "Crop___Disease" labels
6. **Crop Validation** - Compare predicted crop with user selection

### Inference Code Example

```javascript
// Load model
const modelInfo = await predictor.loadModel();
console.log(modelInfo);
// {
//   loaded: true,
//   inputShape: [null, 224, 224, 3],
//   outputShape: [null, 38],
//   totalClasses: 38,
//   confidenceThreshold: 0.3,
//   temperatureSoftmax: 0.35
// }

// Predict (crop argument ignored)
const result = await predictor.predict(imageTensor);

// Get model info
const info = predictor.getModelInfo();
```

## Key Features

### ✅ Offline Capability
- After initial load, everything runs locally
- No internet connection required for predictions
- Works in airplane mode
- Zero server calls for inference

### ✅ Privacy
- Images never leave the browser
- No data transmitted to servers
- Local processing only

### ✅ Speed
- Instant inference (typically <1 second)
- GPU acceleration via WebGL
- WASM fallback for unsupported browsers

### ✅ Crop Validation
- Compares predicted crop with user selection
- Prevents misdiagnosis
- Shows error message on mismatch
- Smart normalization handles variations ("Bell Pepper" vs "Bell_Pepper")

### ✅ Confidence Calibration
- Temperature scaling for realistic confidence scores
- Custom confidence thresholds
- Severity levels: Low, Medium, High
- Top 5 predictions displayed

## Browser Compatibility

| Browser     | Support | Backend  |
|-------------|---------|----------|
| Chrome      | ✅ Yes  | WebGL    |
| Firefox     | ✅ Yes  | WebGL    |
| Safari      | ✅ Yes  | WebGL    |
| Edge        | ✅ Yes  | WebGL    |
| Mobile      | ✅ Yes  | WebGL    |
| Offline     | ✅ Yes  | WASM*    |

*WASM is slower but works without GPU

## Model Size Considerations

Typical model sizes:
- Model file (model.json): 100-200 KB
- Weight shards per 10MB of parameters
- Total size depends on network architecture

**Optimization options:**

```python
# Option 1: Quantization (reduce size, slight accuracy loss)
tfjs.converters.convert_tf_saved_model(
    saved_model_dir=MODEL_SOURCE,
    output_dir=TFJS_OUTPUT_DIR,
    quantization_dtype='uint8'  # Reduces size by 75%
)

# Option 2: Layer pruning (remove non-essential layers)
# Option 3: Knowledge distillation (smaller student model)
```

## API Reference

### ImagePreprocessor

```javascript
// Load image from File or URL
const img = await preprocessor.loadImage(fileOrUrl);

// Preprocess single image to tensor
const tensor = await preprocessor.preprocessImage(fileOrUrl);

// Preprocess batch of images
const batchTensor = await preprocessor.preprocessImages([...]);

// Create preview on canvas
await preprocessor.createPreview(fileOrUrl, canvasElement);
```

### DiseasePredictorTFJS

```javascript
// Load model
const info = await predictor.loadModel();

// Run inference (no crop argument needed)
const result = await predictor.predict(imageTensor);

// Get model info
const info = predictor.getModelInfo();

// Free resources
predictor.dispose();
```

## Troubleshooting

### Model not found
```
❌ Error: Failed to load model
```
**Solution:** Ensure model.json exists in `static/tfjs_model/`
```bash
python tools/convert_model_to_tfjs.py
```

### CORS Issues
```
❌ Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Enable CORS in Flask
```python
from flask_cors import CORS
CORS(app)
```

### Out of Memory
```
❌ OOM error during inference
```
**Solution:** Reduce batch size, dispose tensors properly
```javascript
imageTensor.dispose();  // Always cleanup
```

### Slow Inference
```
⚠️ Inference taking >1 second
```
**Solution:** Check WebGL support, use WASM backend
```javascript
// Force CPU backend (slower but stable)
await tf.setBackend('cpu');
```

## Performance Tips

1. **Reuse Model Instance** - Load once, predict multiple times
2. **Batch Processing** - Process multiple images together
3. **Memory Management** - Always dispose tensors after use
4. **Caching** - Browser caches model files automatically
5. **Format Choice** - PNG for photos, JPEG for efficiency

## Security Considerations

1. ✅ Images stay local (no server transmission)
2. ✅ Model inference happens in browser
3. ✅ No user tracking
4. ✅ No cookies or session storage (unless explicitly added)
5. ✅ HTTPS recommended for production

## Deployment

### Static Hosting (No Server Needed)
```bash
# Copy these files to static hosting (Netlify, GitHub Pages, etc.)
public/offline.html
public/tfjs/imagePreprocessor.js
public/tfjs/DiseasePredictorTFJS.js
static/tfjs_model/
static/class_indices.json
```

### Docker Deployment
```dockerfile
FROM python:3.9
WORKDIR /app
COPY backend ./backend
COPY public ./public
COPY static ./static
RUN pip install -r backend/requirements.txt
CMD ["python", "backend/app.py"]
```

### Production Checklist
- [ ] Model conversion completed
- [ ] Class indices copy verified
- [ ] Flask routes configured
- [ ] CORS enabled (if needed)
- [ ] HTTPS enabled
- [ ] Model files cached (Cache-Control headers)
- [ ] Performance tested
- [ ] Mobile tested
- [ ] Privacy statement added

## Advanced: Custom Model Training

To use your own custom model:

1. Train in Keras/TensorFlow
2. Save as SavedModel:
   ```python
   model.save('Models/custom_model')
   ```
3. Convert using the script
4. Update `offline.html` crop options

## Support & Maintenance

- Model updates: Re-run conversion, redeploy
- Class additions: Update `class_indices.json`
- Bug fixes: Update JS modules
- Performance tuning: Adjust temperature, thresholds

## Summary

You now have:
- ✅ Offline crop disease detection
- ✅ Browser-based inference
- ✅ Privacy-preserving
- ✅ Fast predictions
- ✅ Crop validation
- ✅ Production-ready code

Enjoy! 🌾🤖
