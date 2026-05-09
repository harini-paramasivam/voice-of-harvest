# 🌾 Offline Crop Disease Detection with TensorFlow.js

**Browser-based AI prediction - No internet required after initial load!**

![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![Browser Support](https://img.shields.io/badge/Browsers-All%20Modern-blue)
![Privacy](https://img.shields.io/badge/Privacy-Local%20Processing-orange)

## ⚡ Quick Start (5 minutes)

### 1. Install Dependencies
```bash
pip install -r requirements-tfjs.txt
```

### 2. Run Setup Script
```bash
python setup_tfjs_offline.py
```

This script:
- ✅ Checks Python version
- ✅ Validates TensorFlow/TensorFlow.js installation
- ✅ Verifies SavedModel format
- ✅ Converts model to TensorFlow.js format
- ✅ Creates necessary directories and files
- ✅ Validates conversion

### 3. Integrate with Flask
Add to `backend/app.py`:

```python
from flask_tfjs_config import setup_tfjs_serving

# After creating Flask app
app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Setup TensorFlow.js serving
setup_tfjs_serving(app, BASE_DIR)
```

### 4. Start Server & Open UI
```bash
python backend/app.py
# Open: http://localhost:5000/offline.html
```

### 5. Test Offline Mode
1. Open Developer Tools (F12)
2. Go to **Application** → **Service Workers**
3. Enable "Offline" mode
4. Upload an image
5. **Works offline!** ✨

## 📁 File Structure

```
crop-disease-app/
├── backend/
│   ├── Models/best_model_saved/         # Original Keras SavedModel
│   ├── app.py                           # Flask backend
│   ├── class_indices.json               # Class labels → indices
│   ├── flask_tfjs_config.py             # ← Add configuration here
│   └── tools/convert_model_to_tfjs.py   # ← Run this to convert
│
├── public/
│   ├── tfjs/                            # NEW: TensorFlow.js modules
│   │   ├── ImagePreprocessor.js         # Image loading & preprocessing
│   │   └── DiseasePredictorTFJS.js      # TF.js model & inference
│   └── offline.html                     # NEW: Offline UI (main page)
│
├── static/
│   ├── tfjs_model/                      # NEW: Generated model files
│   │   ├── model.json                   # Model architecture
│   │   ├── group1-shard1of4.bin         # Weight shards
│   │   └── ...
│   └── class_indices.json               # NEW: Class labels copy
│
├── TFJS_SETUP_GUIDE.md                  # Detailed setup guide
├── FLASK_INTEGRATION_EXAMPLE.py         # Flask integration examples
├── setup_tfjs_offline.py                # Automated setup script
└── requirements-tfjs.txt                # Python dependencies
```

## 🎯 Key Features

### ✅ Offline Capability
- Complete inference in browser
- Works **without internet** after initial load
- Perfect for field deployment
- No server calls for prediction

### ✅ Privacy First
- Images **never leave device**
- No data transmission to servers
- Local processing only
- User controls what's computed

### ✅ Fast Inference
- **<1 second** typical inference time
- GPU acceleration (WebGL)
- WASM fallback for compatibility
- Instant results

### ✅ Crop Validation
- Detects if image matches selected crop
- Prevents misdiagnosis
- Smart normalization
- Clear error messages

### ✅ Confidence & Severity
- Calibrated confidence scores
- Severity levels: Low/Medium/High
- Top 5 predictions displayed
- Inference timing metrics

## 🚀 What Gets Converted?

### Input
```
backend/Models/best_model_saved/
├── saved_model.pb         # Model architecture
├── assets/
├── variables/
│   ├── variables.data
│   └── variables.index
```

### Output (TensorFlow.js Format)
```
static/tfjs_model/
├── model.json             # ~100 KB - Model structure
├── group1-shard1of4.bin   # Weight shard 1
├── group1-shard2of4.bin   # Weight shard 2
├── group1-shard3of4.bin   # Weight shard 3
└── group1-shard4of4.bin   # Weight shard 4
```

## 📊 Model Compatibility

| Property | Format |
|----------|--------|
| Input Shape | `[1, 224, 224, 3]` (Batch, Height, Width, RGB) |
| Input Type | `float32` (-1.0 to 1.0 normalized) |
| Output Shape | `[1, num_classes]` |
| Preprocessing | Normalization, center crop, resize |
| Classes | From `class_indices.json` |

## 🔧 Usage Examples

### Load Model in JavaScript
```javascript
import { DiseasePredictorTFJS } from '/tfjs/DiseasePredictorTFJS.js';
import { ImagePreprocessor } from '/tfjs/ImagePreprocessor.js';

// Initialize
const predictor = new DiseasePredictorTFJS(
  '/static/tfjs_model/model.json',
  classIndices
);

// Load model
await predictor.loadModel();

// Preprocess image
const preprocessor = new ImagePreprocessor(224);
const imageTensor = await preprocessor.preprocessImage(imageFile);

// Predict
// crop selection argument is no longer required; model infers crop automatically
const result = await predictor.predict(imageTensor);

// Cleanup
imageTensor.dispose();
```

### Result Format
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
    // ... top 5 predictions
  ],
  "timestamp": "2026-02-26T10:30:45.123Z"
}
```

## 🌐 Browser Support

| Browser | Status | Backend |
|---------|--------|---------|
| Chrome  | ✅ Supported | WebGL |
| Firefox | ✅ Supported | WebGL |
| Safari  | ✅ Supported | WebGL |
| Edge    | ✅ Supported | WebGL |
| Mobile  | ✅ Supported | WebGL |
| Offline | ✅ Supported | WASM* |

*WASM slower but works without GPU

## 📈 Performance Metrics

Typical performance on modern hardware:

| Task | Time |
|------|------|
| Model Load | 2-5 seconds |
| Image Preprocess | 50-100 ms |
| Inference | 200-500 ms |
| Total | ~1 second |

Model size: Depends on network (typically 50-150 MB)

## 🔍 Troubleshooting

### "Model not found"
```bash
python tools/convert_model_to_tfjs.py
```

### "CORS blocked"
Add to Flask:
```python
from flask_cors import CORS
CORS(app)
```

### "Out of Memory"
```javascript
imageTensor.dispose();  // Always cleanup tensors
```

### Slow predictions
- Check WebGL support in DevTools
- Use WASM backend if WebGL unavailable
- Reduce batch size

## 📚 Documentation

- **[TFJS_SETUP_GUIDE.md](TFJS_SETUP_GUIDE.md)** - Complete technical guide
- **[FLASK_INTEGRATION_EXAMPLE.py](FLASK_INTEGRATION_EXAMPLE.py)** - Flask integration
- **Inline comments** - Code documentation

## 🔐 Security & Privacy

✅ **Images never leave the browser**
- No HTTP transmission
- No server storage
- Local processing only

✅ **Model files cached locally**
- Download once
- Works offline thereafter
- No repeated network calls

✅ **No tracking**
- No analytics
- No cookies (unless you add them)
- No user profiling

✅ **HTTPS recommended** for production

## 🚢 Deployment

### Option 1: Flask + Static Files
```bash
python backend/app.py
```
Access: `http://localhost:5000/offline.html`

### Option 2: Static Hosting (Netlify, GitHub Pages)
```bash
# Copy these files to static host:
public/offline.html
public/tfjs/
static/tfjs_model/
static/class_indices.json
```

### Option 3: Docker
```dockerfile
FROM python:3.9
WORKDIR /app
COPY . .
RUN pip install -r requirements-tfjs.txt
RUN python tools/convert_model_to_tfjs.py
CMD ["python", "backend/app.py"]
```

## 🎓 How It Works

```
┌─────────────────────────────────┐
│   1. User Opens offline.html     │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   2. Download model.json         │
│      Download class_indices.json │
│      (Cached in browser)         │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   3. Load TensorFlow.js library  │
│      Initialize model weights    │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   4. User selects crop & uploads │
│      image (local file)          │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   5. JavaScript:                 │
│      - Resize image 224x224      │
│      - Normalize pixel values    │
│      - Create tensor [1,224,...] │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   6. TensorFlow.js inference:    │
│      - Run forward pass          │
│      - Get predictions           │
│      - Apply temperature scaling │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   7. Post-process results:       │
│      - Extract crop/disease      │
│      - Validate crop match       │
│      - Format response           │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│   8. Display results in UI       │
│      NO SERVER CALLS!            │
└─────────────────────────────────┘
```

## 💡 Tips & Best Practices

1. **Image Quality**
   - Clear, well-lit photos
   - Include disease symptoms
   - Square 224×224 crops work best

2. **Crop Selection**
   - Select exact crop for validation
   - Prevents misdiagnosis
   - Better accuracy

3. **Memory Management**
   - Always dispose tensors
   - Reuse model instance
   - Batch process when possible

4. **Production**
   - Test on target devices
   - Check browser compatibility
   - Monitor model performance
   - Have fallback to server

## 🤝 Contributing

Issues? Questions?

1. Check [TFJS_SETUP_GUIDE.md](TFJS_SETUP_GUIDE.md)
2. Review [FLASK_INTEGRATION_EXAMPLE.py](FLASK_INTEGRATION_EXAMPLE.py)
3. Check console errors (F12)
4. Verify model conversion

## 📄 License

Same as main project

## 🎉 Features Checklist

- [x] TensorFlow.js model conversion
- [x] Image preprocessing (224×224, normalization)
- [x] Local inference (no server calls)
- [x] Crop validation
- [x] Confidence calibration
- [x] Severity estimation
- [x] Top 5 predictions
- [x] Error handling
- [x] Mobile support
- [x] Offline capability
- [x] GPU acceleration
- [x] Privacy-first design

## 🚀 Next Steps

1. Run `python setup_tfjs_offline.py`
2. Add Flask integration routes
3. Open `http://localhost:5000/offline.html`
4. Upload an image
5. Enjoy offline predictions! 🌾

---

**Questions? See [TFJS_SETUP_GUIDE.md](TFJS_SETUP_GUIDE.md) for detailed documentation.**
