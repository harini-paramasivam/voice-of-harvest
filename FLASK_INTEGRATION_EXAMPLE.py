"""
Example: How to Integrate TensorFlow.js Serving into backend/app.py

This file shows exactly where and how to add TensorFlow.js model serving
to your existing Flask application.

Copy the relevant sections to your backend/app.py
"""

# ===== AT THE TOP OF YOUR app.py =====

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS  # Enable CORS
import os
import json
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)

# ===== AFTER FLASK APP CREATION =====

# Create Flask app
app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Enable CORS for TensorFlow.js
CORS(app, resources={r"/*": {"origins": "*"}})

# ===== CONFIGURATION SECTION =====

# TensorFlow.js configuration
TFJS_MODEL_DIR = os.path.join(BASE_DIR, '..', 'static', 'tfjs_model')
CLASS_INDICES_PATH = os.path.join(BASE_DIR, 'class_indices.json')
STATIC_DIR = os.path.join(BASE_DIR, '..', 'static')

# ===== ADD THESE ROUTES BEFORE app.run() =====

@app.route('/static/tfjs_model/<path:filename>', methods=['GET'])
def serve_tfjs_model(filename):
    """
    Serve TensorFlow.js model files with proper MIME types and CORS headers.
    
    Files served:
    - model.json (model architecture)
    - *.bin (weight shards)
    - *.weights.json (weight metadata)
    """
    try:
        model_dir = os.path.join(BASE_DIR, '..', 'static', 'tfjs_model')
        
        # Security check: verify file exists and is in model directory
        requested_path = os.path.abspath(os.path.join(model_dir, filename))
        if not requested_path.startswith(os.path.abspath(model_dir)):
            return jsonify({"error": "Invalid path"}), 403
        
        if not os.path.exists(requested_path):
            return jsonify({"error": f"File not found: {filename}"}), 404
        
        response = send_from_directory(model_dir, filename)
        
        # Add CORS headers
        response.headers['Access-Control-Allow-Origin'] = '*'
        
        # Long cache for model files (1 year)
        response.headers['Cache-Control'] = 'public, max-age=31536000'
        
        # Set appropriate MIME types
        if filename.endswith('.json'):
            response.headers['Content-Type'] = 'application/json'
        elif filename.endswith('.bin'):
            response.headers['Content-Type'] = 'application/octet-stream'
        elif filename.endswith('.weights.json'):
            response.headers['Content-Type'] = 'application/json'
        
        logging.info(f"✅ Serving TFJS file: {filename}")
        return response
        
    except Exception as e:
        logging.error(f"❌ Error serving TFJS model: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/static/class_indices.json', methods=['GET'])
def serve_class_indices():
    """
    Serve class indices for frontend model initialization.
    Maps class names to indices: {"Apple___Scab": 0, "Tomato___Early_Blight": 1, ...}
    """
    try:
        class_indices_path = os.path.join(BASE_DIR, 'class_indices.json')
        
        if not os.path.exists(class_indices_path):
            return jsonify({"error": "Class indices not found"}), 404
        
        with open(class_indices_path, 'r', encoding='utf-8') as f:
            indices = json.load(f)
        
        response = jsonify(indices)
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Cache-Control'] = 'public, max-age=604800'  # 1 week
        
        logging.info(f"✅ Served class indices ({len(indices)} classes)")
        return response
        
    except Exception as e:
        logging.error(f"❌ Error serving class indices: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/tfjs/model-info', methods=['GET'])
def get_tfjs_model_info():
    """
    Get comprehensive information about the loaded TensorFlow.js model.
    
    Returns:
    - Model availability status
    - Model file paths and sizes
    - Total number of classes
    - Model configuration
    - Inference backend (browser)
    """
    try:
        model_json_path = os.path.join(BASE_DIR, '..', 'static', 'tfjs_model', 'model.json')
        
        if not os.path.exists(model_json_path):
            return jsonify({
                "available": False,
                "message": "TensorFlow.js model not found",
                "instructions": "Run: python tools/convert_model_to_tfjs.py"
            }), 404
        
        # Get model file sizes
        model_dir = os.path.dirname(model_json_path)
        files = []
        total_size = 0
        
        for filename in os.listdir(model_dir):
            filepath = os.path.join(model_dir, filename)
            if os.path.isfile(filepath):
                size = os.path.getsize(filepath)
                total_size += size
                files.append({
                    "name": filename,
                    "size_kb": round(size / 1024, 2)
                })
        
        # Load model configuration
        with open(model_json_path, 'r') as f:
            model_config = json.load(f)
        
        # Count classes
        class_indices_path = os.path.join(BASE_DIR, 'class_indices.json')
        class_count = 0
        if os.path.exists(class_indices_path):
            with open(class_indices_path, 'r') as f:
                classes = json.load(f)
                class_count = len(classes)
        
        return jsonify({
            "available": True,
            "model_url": "/static/tfjs_model/model.json",
            "class_indices_url": "/static/class_indices.json",
            "format": model_config.get('format', 'graphs'),
            "generatedBy": model_config.get('generatedBy', 'unknown'),
            "total_size_mb": round(total_size / (1024**2), 2),
            "total_size_kb": round(total_size / 1024, 2),
            "file_count": len(files),
            "files": files,
            "total_classes": class_count,
            "input_shape": [1, 224, 224, 3],
            "output_shape": [1, class_count],
            "inference_backend": "browser (WebGL/WASM)",
            "offline_capable": True
        })
        
    except json.JSONDecodeError as e:
        logging.error(f"❌ Error parsing model.json: {e}")
        return jsonify({"error": "Invalid model.json format"}), 500
    except Exception as e:
        logging.error(f"❌ Error getting model info: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/tfjs/verify', methods=['GET'])
def verify_tfjs_installation():
    """
    Verify that TensorFlow.js model is properly installed and ready.
    
    Checks:
    - Model directory exists
    - model.json exists
    - Weight files exist
    - Class indices available
    
    Returns: Setup status and any issues found
    """
    try:
        checks = {}
        errors = []
        
        # Check model directory
        model_dir = os.path.join(BASE_DIR, '..', 'static', 'tfjs_model')
        checks['model_directory_exists'] = os.path.isdir(model_dir)
        
        # Check model.json
        model_json = os.path.join(model_dir, 'model.json')
        checks['model_json_exists'] = os.path.isfile(model_json)
        
        # Check weight files
        weight_files = [f for f in os.listdir(model_dir) 
                       if f.endswith('.bin') or f.endswith('.weights.json')]
        checks['weight_files_exist'] = len(weight_files) > 0
        checks['weight_file_count'] = len(weight_files)
        
        # Check class indices
        class_idx_path = os.path.join(BASE_DIR, 'class_indices.json')
        checks['class_indices_exists'] = os.path.isfile(class_idx_path)
        
        # Determine status
        all_passed = all(v for k, v in checks.items() if k != 'weight_file_count')
        
        if not checks['model_directory_exists']:
            errors.append("Model directory not found at: " + model_dir)
        if not checks['model_json_exists']:
            errors.append("model.json not found")
        if not checks['weight_files_exist']:
            errors.append("No weight files (.bin files) found")
        if not checks['class_indices_exists']:
            errors.append("class_indices.json not found")
        
        response_data = {
            "status": "ready" if all_passed else "incomplete",
            "checks": checks,
            "errors": errors,
            "message": (
                "✅ TensorFlow.js model is ready for offline prediction"
                if all_passed
                else "❌ Model setup incomplete. Run: python tools/convert_model_to_tfjs.py"
            ),
            "next_steps": [
                "1. Open http://localhost:5000/offline.html",
                "2. Select a crop image",
                "3. Upload and click 'Analyze'",
                "4. Prediction runs locally in browser"
            ] if all_passed else [
                "1. Run: python tools/convert_model_to_tfjs.py",
                "2. Verify all files are created",
                "3. Restart Flask server"
            ]
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        logging.error(f"❌ Verification error: {e}")
        return jsonify({
            "status": "error",
            "error": str(e)
        }), 500


# ===== EXAMPLE: How to call these endpoints =====
"""
# In your frontend JavaScript:

// 1. Check model status
fetch('/api/tfjs/verify')
  .then(r => r.json())
  .then(data => console.log('Model status:', data));

// 2. Get detailed model info
fetch('/api/tfjs/model-info')
  .then(r => r.json())
  .then(data => console.log('Model info:', data));

// 3. Load model.json from static
const model = await tf.loadLayersModel('/static/tfjs_model/model.json');

// 4. Load class indices
const classIndices = await fetch('/static/class_indices.json').then(r => r.json());
"""

# ===== IN app.run() =====
"""
if __name__ == '__main__':
    # Your existing configuration...
    
    # Make sure Flask can serve static files
    # static_folder should point to your 'static' directory
    
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000
    )
"""
