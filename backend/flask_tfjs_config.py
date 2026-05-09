"""
Flask Configuration for TensorFlow.js Model Serving

Add this to your Flask app (backend/app.py) to serve TensorFlow.js models
and enable offline prediction support.

Include these sections in your Flask app:
1. Configure static file serving (CORS, MIME types, caching)
2. Add a model info endpoint
3. Verify model conversion
"""

# Add these imports to your Flask app
from flask import send_from_directory, jsonify
import mimetypes

# Register MIME types for TensorFlow.js files
mimetypes.add_type('application/json', '.weights.json')
mimetypes.add_type('application/octet-stream', '.bin')

# ===== ADD THESE TO YOUR FLASK APP =====

def setup_tfjs_serving(app, base_dir):
    """
    Configure Flask app for serving TensorFlow.js models.
    
    Args:
        app: Flask application instance
        base_dir: Base directory of the Flask app (e.g., os.path.dirname(os.path.abspath(__file__)))
    """
    
    # ===== ROUTE 1: Serve TensorFlow.js Model Files =====
    @app.route('/static/tfjs_model/<path:filename>', methods=['GET'])
    def serve_tfjs_model(filename):
        """
        Serve TensorFlow.js model files with proper MIME types and CORS headers.
        """
        try:
            model_dir = os.path.join(base_dir, 'static', 'tfjs_model')
            
            if not os.path.exists(os.path.join(model_dir, filename)):
                return jsonify({"error": f"Model file not found: {filename}"}), 404
            
            response = send_from_directory(model_dir, filename)
            
            # Add CORS headers
            response.headers['Access-Control-Allow-Origin'] = '*'
            response.headers['Cache-Control'] = 'public, max-age=31536000'
            
            # Set appropriate MIME types
            if filename.endswith('.json'):
                response.headers['Content-Type'] = 'application/json'
            elif filename.endswith('.bin'):
                response.headers['Content-Type'] = 'application/octet-stream'
            elif filename.endswith('.weights.json'):
                response.headers['Content-Type'] = 'application/json'
            
            return response
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    # ===== ROUTE 2: Get TensorFlow.js Model Metadata =====
    @app.route('/api/tfjs/model-info', methods=['GET'])
    def get_tfjs_model_info():
        """
        Get information about the loaded TensorFlow.js model.
        Useful for frontend to verify model availability.
        """
        try:
            model_path = os.path.join(base_dir, 'static', 'tfjs_model', 'model.json')
            
            if not os.path.exists(model_path):
                return jsonify({
                    "available": False,
                    "message": "TensorFlow.js model not found. Run conversion script."
                }), 404
            
            # Get model file sizes
            total_size = 0
            file_count = 0
            model_dir = os.path.dirname(model_path)
            
            for file in os.listdir(model_dir):
                file_path = os.path.join(model_dir, file)
                if os.path.isfile(file_path):
                    total_size += os.path.getsize(file_path)
                    file_count += 1
            
            # Load model.json for details
            with open(model_path, 'r') as f:
                model_config = json.load(f)
            
            # Load class indices
            class_indices_path = os.path.join(base_dir, 'static', 'class_indices.json')
            class_count = 0
            if os.path.exists(class_indices_path):
                with open(class_indices_path, 'r') as f:
                    class_data = json.load(f)
                    class_count = len(class_data)
            
            return jsonify({
                "available": True,
                "model_url": "/static/tfjs_model/model.json",
                "class_indices_url": "/static/class_indices.json",
                "format": model_config.get('format', 'unknown'),
                "total_size_mb": round(total_size / (1024 * 1024), 2),
                "file_count": file_count,
                "total_classes": class_count,
                "model_config": model_config.get('modelTopology', {}),
                "inference_backend": "browser",
                "offline_capable": True
            })
        except Exception as e:
            logging.error(f"Error getting model info: {e}")
            return jsonify({"error": str(e)}), 500

    # ===== ROUTE 3: Verify Model Conversion Status =====
    @app.route('/api/tfjs/verify', methods=['GET'])
    def verify_tfjs_model():
        """
        Verify that the TensorFlow.js model is properly converted and available.
        Returns detailed status information.
        """
        try:
            model_dir = os.path.join(base_dir, 'static', 'tfjs_model')
            
            checks = {
                "model_directory_exists": os.path.isdir(model_dir),
                "model_json_exists": os.path.isfile(os.path.join(model_dir, 'model.json')),
                "class_indices_exists": os.path.isfile(os.path.join(base_dir, 'static', 'class_indices.json')),
                "files_in_model_dir": []
            }
            
            if os.path.isdir(model_dir):
                checks["files_in_model_dir"] = os.listdir(model_dir)
            
            all_passed = all(v for k, v in checks.items() if k != 'files_in_model_dir')
            
            return jsonify({
                "status": "ready" if all_passed else "incomplete",
                "checks": checks,
                "message": "Model is ready for offline prediction" if all_passed else "Model conversion required. Run: python tools/convert_model_to_tfjs.py"
            })
        except Exception as e:
            return jsonify({"status": "error", "error": str(e)}), 500

    logging.info("✅ TensorFlow.js model serving routes configured")


# ===== INTEGRATION EXAMPLE =====
"""
In your main Flask app (backend/app.py), add this:

import os
from flask_tfjs_config import setup_tfjs_serving

# After creating Flask app
app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Setup TensorFlow.js serving
setup_tfjs_serving(app, BASE_DIR)

# Now the following routes will be available:
# - GET /static/tfjs_model/model.json           (Model file)
# - GET /static/tfjs_model/*.bin                (Weight shards)
# - GET /static/class_indices.json              (Class labels)
# - GET /api/tfjs/model-info                    (Model metadata)
# - GET /api/tfjs/verify                        (Verification status)
"""
