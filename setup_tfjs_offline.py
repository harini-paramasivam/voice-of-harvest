#!/usr/bin/env python3
"""
Quick Start Script for TensorFlow.js Offline Detection Setup

This script automates the entire setup process:
1. Checks dependencies
2. Converts model to TensorFlow.js format
3. Verifies all files
4. Provides next steps

Usage:
    python setup_tfjs_offline.py
"""

import os
import sys
import subprocess
import json
from pathlib import Path

def check_python_version():
    """Ensure Python 3.8+"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8+ required")
        sys.exit(1)
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor}")

def check_dependencies():
    """Check if required packages are installed"""
    required = ['tensorflow', 'tensorflowjs']
    missing = []
    
    for pkg in required:
        try:
            __import__(pkg)
            print(f"✅ {pkg}")
        except ImportError:
            print(f"❌ {pkg} - NOT FOUND")
            missing.append(pkg)
    
    if missing:
        print(f"\n❌ Missing packages: {', '.join(missing)}")
        print("\nInstall with:")
        print(f"  pip install {' '.join(missing)}")
        return False
    
    return True

def verify_model_structure():
    """Verify SavedModel structure"""
    model_path = Path('backend/Models/best_model_saved')
    
    if not model_path.exists():
        print(f"❌ Model not found at {model_path}")
        return False
    
    required_files = ['saved_model.pb', 'variables']
    for f in required_files:
        if not (model_path / f).exists():
            print(f"❌ Missing {f}")
            return False
    
    print(f"✅ SavedModel verified at {model_path}")
    return True

def verify_class_indices():
    """Verify class_indices.json exists"""
    class_file = Path('backend/class_indices.json')
    
    if not class_file.exists():
        print(f"❌ Class indices not found at {class_file}")
        return False
    
    try:
        with open(class_file, 'r') as f:
            classes = json.load(f)
            print(f"✅ Class indices verified ({len(classes)} classes)")
            return True
    except Exception as e:
        print(f"❌ Error reading class indices: {e}")
        return False

def convert_model():
    """Run model conversion"""
    print("\n" + "="*60)
    print("Converting Model to TensorFlow.js Format...")
    print("="*60)
    
    try:
        result = subprocess.run(
            [sys.executable, 'tools/convert_model_to_tfjs.py'],
            cwd='.',
            capture_output=True,
            text=True,
            timeout=600
        )
        
        if result.returncode != 0:
            print("❌ Conversion failed:")
            print(result.stderr)
            return False
        
        print(result.stdout)
        return True
    except subprocess.TimeoutExpired:
        print("❌ Conversion timed out (>10 minutes)")
        return False
    except Exception as e:
        print(f"❌ Conversion error: {e}")
        return False

def verify_conversion():
    """Verify converted model files"""
    tfjs_dir = Path('static/tfjs_model')
    
    if not tfjs_dir.exists():
        print(f"❌ TensorFlow.js model directory not found at {tfjs_dir}")
        return False
    
    required_files = ['model.json']
    for f in required_files:
        if not (tfjs_dir / f).exists():
            print(f"❌ Missing {f}")
            return False
    
    # Check for weight files
    weight_files = list(tfjs_dir.glob('*.bin')) + list(tfjs_dir.glob('*.weights.json'))
    if not weight_files:
        print("⚠️  No weight files found")
        return False
    
    total_size_mb = sum(f.stat().st_size for f in tfjs_dir.iterdir()) / (1024**2)
    
    print(f"✅ TensorFlow.js model verified")
    print(f"   Files: {len(list(tfjs_dir.iterdir()))} files")
    print(f"   Size: {total_size_mb:.2f} MB")
    
    return True

def check_flask_integration():
    """Check if Flask app has TensorFlow.js setup"""
    app_file = Path('backend/app.py')
    
    if not app_file.exists():
        print("⚠️  Flask app.py not found for verification")
        return False
    
    content = app_file.read_text()
    
    if 'setup_tfjs_serving' in content:
        print("✅ Flask TensorFlow.js integration already added")
        return True
    else:
        print("⚠️  Flask TensorFlow.js integration not detected")
        print("   Add to backend/app.py:")
        print("   from flask_tfjs_config import setup_tfjs_serving")
        print("   setup_tfjs_serving(app, BASE_DIR)")
        return False

def show_next_steps():
    """Display next steps"""
    print("\n" + "="*60)
    print("✅ Setup Complete! Next Steps:")
    print("="*60)
    print("""
1. Update your Flask app (backend/app.py):
   
   from flask_tfjs_config import setup_tfjs_serving
   
   # After creating Flask app:
   setup_tfjs_serving(app, BASE_DIR)

2. Start Flask server:
   
   python backend/app.py

3. Open browser:
   
   http://localhost:5000/offline.html

4. Test offline mode:
   
   - Open Developer Tools (F12)
   - Go to Application tab
   - Enable "Offline" mode
   - Try uploading an image
   - Prediction should work without internet!

Files created:
   ✅ static/tfjs_model/model.json - Model architecture
   ✅ static/tfjs_model/*.bin - Model weights
   ✅ static/class_indices.json - Class labels
   ✅ public/tfjs/ImagePreprocessor.js - Image preprocessing
   ✅ public/tfjs/DiseasePredictorTFJS.js - TensorFlow.js predictor
   ✅ public/offline.html - Offline prediction UI

For detailed documentation:
   → Read TFJS_SETUP_GUIDE.md
""")

def main():
    print("="*60)
    print("Crop Disease Detection - TensorFlow.js Setup")
    print("="*60)
    print()
    
    # Check Python
    print("Checking Python...")
    check_python_version()
    print()
    
    # Check dependencies
    print("Checking dependencies...")
    if not check_dependencies():
        print("\nPlease install missing packages and try again.")
        sys.exit(1)
    print()
    
    # Verify model
    print("Verifying model...")
    if not verify_model_structure():
        sys.exit(1)
    if not verify_class_indices():
        sys.exit(1)
    print()
    
    # Convert model
    if not convert_model():
        print("\nFailed to convert model. Check error messages above.")
        sys.exit(1)
    print()
    
    # Verify conversion
    if not verify_conversion():
        print("\nModel conversion verification failed.")
        sys.exit(1)
    print()
    
    # Check Flask
    print("Checking Flask integration...")
    check_flask_integration()
    print()
    
    # Success
    show_next_steps()

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n❌ Setup cancelled by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {e}")
        sys.exit(1)
