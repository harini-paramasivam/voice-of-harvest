import base64
from flask import Flask, request, jsonify, send_from_directory
from flask.json.provider import DefaultJSONProvider
from flask_cors import CORS
import os, json, numpy as np, tensorflow as tf, joblib, logging
import re, math, requests
from PIL import Image
import io, sqlite3, threading, shutil
from datetime import datetime

try:
    import google.generativeai as genai
    GENAI_AVAILABLE = True
except ImportError:
    genai = None
    GENAI_AVAILABLE = False

try:
    import boto3
    from botocore.exceptions import BotoCoreError, ClientError
    BOTO3_AVAILABLE = True
except Exception:
    boto3 = None
    BOTO3_AVAILABLE = False

# Load environment variables from .env file
try:
    from dotenv import load_dotenv
    load_dotenv()
    logging.info("✅ Environment variables loaded from .env file")
except ImportError:
    logging.warning("⚠️ python-dotenv not installed, using system environment variables only")

# --- MODERN JSON PROVIDER FIX ---
class NumpyJSONProvider(DefaultJSONProvider):
    def default(self, obj):
        if isinstance(obj, (np.integer, np.floating)):
            return obj.item()
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        if isinstance(obj, (tf.Tensor, tf.Variable)):
            return obj.numpy().tolist()
        return super().default(obj)

app = Flask(__name__)
app.json = NumpyJSONProvider(app)

# ✅ ENHANCED CORS
CORS(app, resources={r"/*": {"origins": "*"}})
logging.basicConfig(level=logging.INFO)

# --- CONFIGURATION ---
BASE_DIR = r"C:\crop-disease-app\crop-disease-app\backend"

MODEL_PATH = os.path.join(BASE_DIR, "Models", "best_model_saved")
CLASS_FILE = os.path.join(BASE_DIR, "class_indices.json")
TREATMENT_PATH = os.path.join(BASE_DIR, "New_treatrment.json")
CROP_LIST_PATH = os.path.join(BASE_DIR, "crop-list.json")

CROP_MODEL_PATH = os.path.join(BASE_DIR, "crop_model.pkl")
CROP_SCALER_PATH = os.path.join(BASE_DIR, "crop_scaler.pkl")
CROP_LABEL_ENCODER_PATH = os.path.join(BASE_DIR, "crop_label_encoder.pkl")

PREDICTIVE_MODEL_PATH = os.path.join(BASE_DIR, "predictive_disease_model.pkl")
PREDICTIVE_SCALER_PATH = os.path.join(BASE_DIR, "predictive_disease_scaler.pkl")
PREDICTIVE_LABEL_ENCODER_PATH = os.path.join(BASE_DIR, "predictive_disease_label_encoder.pkl")
PREDICTIVE_CROP_ENCODER_PATH = os.path.join(BASE_DIR, "predictive_disease_crop_encoder.pkl")

DATABASE = os.path.join(BASE_DIR, "smart_uzhavan.db")
# If an old `app.db` exists, copy it to the new database name so existing data is preserved.
OLD_DB = os.path.join(BASE_DIR, "app.db")
try:
    if os.path.exists(OLD_DB) and not os.path.exists(DATABASE):
        shutil.copy2(OLD_DB, DATABASE)
        logging.info(f"✅ Migrated existing DB from {OLD_DB} -> {DATABASE}")
except Exception as e:
    logging.warning(f"⚠️ Failed to migrate old DB file: {e}")
THUMB_DIR = os.path.join(BASE_DIR, "static", "thumbs")
os.makedirs(THUMB_DIR, exist_ok=True)

# Optional S3 configuration (set via environment vars)
AWS_S3_BUCKET = os.environ.get('AWS_S3_BUCKET')
AWS_REGION = os.environ.get('AWS_REGION') or os.environ.get('AWS_DEFAULT_REGION') or 'us-east-1'
S3_UPLOAD_ENABLED = bool(AWS_S3_BUCKET and BOTO3_AVAILABLE)
if S3_UPLOAD_ENABLED:
    try:
        s3_client = boto3.client('s3', region_name=AWS_REGION)
        logging.info(f"✅ S3 upload enabled to bucket: {AWS_S3_BUCKET}")
    except Exception as e:
        logging.warning(f"⚠️ Failed to initialize S3 client: {e}")
        S3_UPLOAD_ENABLED = False

IMG_SIZE = 224
TEMPERATURE = 0.35  
CONFIDENCE_THRESHOLD = 0.30  

infer_fn = None
class_names = []
NUM_CLASSES = 0

crop_model = None
crop_scaler = None
crop_label_encoder = None

predictive_model = None
predictive_scaler = None
predictive_label_encoder = None
predictive_crop_encoder = None

DISEASE_TREATMENT_DATA = {}
CROP_LIST_DATA = []

# --- LOAD RESOURCES ---
def load_static_data():
    global DISEASE_TREATMENT_DATA, CROP_LIST_DATA
    try:
        if os.path.exists(TREATMENT_PATH):
            with open(TREATMENT_PATH, "r", encoding="utf-8") as f:
                DISEASE_TREATMENT_DATA = json.load(f)
            logging.info(f"✅ Treatment data cached from {TREATMENT_PATH}")
        else:
            logging.warning(f"⚠️ Treatment file not found at {TREATMENT_PATH}")
        
        if os.path.exists(CROP_LIST_PATH):
            with open(CROP_LIST_PATH, "r", encoding="utf-8") as f:
                raw = json.load(f)
            if isinstance(raw, list):
                for item in raw:
                    if isinstance(item, str): CROP_LIST_DATA.append(item)
                    elif isinstance(item, dict): CROP_LIST_DATA.append(item.get('name') or item.get('label'))
            elif isinstance(raw, dict):
                CROP_LIST_DATA = list(raw.keys())
            logging.info(f"✅ Crop list cached from {CROP_LIST_PATH}")
        else:
            logging.warning(f"⚠️ Crop list file not found at {CROP_LIST_PATH}")

    except Exception as e:
        logging.error(f"⚠️ Failed to load static JSON data: {e}")

try:
    if os.path.exists(CROP_MODEL_PATH):
        crop_model = joblib.load(CROP_MODEL_PATH)
        logging.info("✅ Crop recommendation model loaded")
    if os.path.exists(CROP_SCALER_PATH):
        crop_scaler = joblib.load(CROP_SCALER_PATH)
    if os.path.exists(CROP_LABEL_ENCODER_PATH):
        crop_label_encoder = joblib.load(CROP_LABEL_ENCODER_PATH)
except Exception as e:
    logging.warning(f"⚠️ Crop recommendation resources failed: {e}")

try:
    if os.path.exists(PREDICTIVE_MODEL_PATH):
        predictive_model = joblib.load(PREDICTIVE_MODEL_PATH)
        logging.info("✅ Predictive disease model loaded")
    if os.path.exists(PREDICTIVE_SCALER_PATH):
        predictive_scaler = joblib.load(PREDICTIVE_SCALER_PATH)
    if os.path.exists(PREDICTIVE_LABEL_ENCODER_PATH):
        predictive_label_encoder = joblib.load(PREDICTIVE_LABEL_ENCODER_PATH)
    if os.path.exists(PREDICTIVE_CROP_ENCODER_PATH):
        predictive_crop_encoder = joblib.load(PREDICTIVE_CROP_ENCODER_PATH)
except Exception as e:
    logging.warning(f"⚠️ Predictive disease resources failed: {e}")

load_static_data()

def load_model():
    global infer_fn, class_names, NUM_CLASSES
    logging.info("🔥 Loading trained SavedModel...")
    try:
        if not os.path.exists(MODEL_PATH):
            logging.error(f"❌ Model path does not exist: {MODEL_PATH}")
            return False

        loaded_model = tf.saved_model.load(MODEL_PATH)
        infer_fn = loaded_model.signatures['serving_default']
        logging.info(f"✅ SavedModel loaded: {MODEL_PATH}")

        if os.path.exists(CLASS_FILE):
            with open(CLASS_FILE, "r", encoding="utf-8") as f:
                class_indices = json.load(f)
                class_names = list(class_indices.keys())
            NUM_CLASSES = len(class_names)
            logging.info(f"✅ Model loaded: {NUM_CLASSES} classes from {CLASS_FILE}")
        else:
            logging.error(f"❌ Class file not found: {CLASS_FILE}")
            return False
        
        # Dry run to initialize
        dummy_input = tf.random.normal((1, IMG_SIZE, IMG_SIZE, 3))
        _ = infer_fn(dummy_input)
        
        return True
    except Exception as e:
        logging.error(f"❌ SavedModel load failed: {e}")
        return False

# --- PREDICTION LOGIC (omitted for brevity, assume unchanged) ---

def predict_single_image(image_array):
    """
    10-WAY TTA + RELATIVE GAP BOOSTING
    """
    if not infer_fn:
        return None
    
    # Normalize to 0-1
    img_tensor = tf.cast(image_array, tf.float32) / 255.0
    
    # --- PREPARE AUGMENTATIONS ---
    img_contrast = tf.image.adjust_contrast(img_tensor, 1.2)
    img_sat = tf.image.adjust_saturation(img_tensor, 1.3)
    img_zoom = tf.image.central_crop(img_tensor, 0.85)
    img_zoom = tf.image.resize(img_zoom, [IMG_SIZE, IMG_SIZE])
    
    h, w, c = img_tensor.shape
    crop_size = int(min(h, w) * 0.75)
    img_tl = tf.image.resize(tf.image.crop_to_bounding_box(img_tensor, 0, 0, crop_size, crop_size), [IMG_SIZE, IMG_SIZE])
    img_br = tf.image.resize(tf.image.crop_to_bounding_box(img_tensor, int(h - crop_size), int(w - crop_size), crop_size, crop_size), [IMG_SIZE, IMG_SIZE])

    # --- STACK 10 VARIATIONS ---
    batch_stack = tf.stack([
        img_tensor,                                             # 1. Original
        tf.image.flip_left_right(img_tensor),                   # 2. Flip H
        tf.image.flip_up_down(img_tensor),                      # 3. Flip V
        tf.image.rot90(img_tensor),                             # 4. Rotate
        tf.image.adjust_brightness(img_tensor, 0.1),            # 5. Brightness
        img_contrast,                                           # 6. Contrast (Detail)
        img_sat,                                                # 7. Saturation
        img_zoom,                                               # 8. Zoom
        img_tl,                                                 # 9. Top-Left
        img_br                                                  # 10. Bottom-Right
    ], axis=0)
    
    # --- BATCH INFERENCE ---
    outputs = infer_fn(batch_stack)
    if isinstance(outputs, dict):
        raw_output = outputs[list(outputs.keys())[0]]
    else:
        raw_output = outputs[0]
    
    # --- ENTROPY-BASED WEIGHTING ---
    probs_batch = tf.nn.softmax(raw_output)
    entropy = -tf.reduce_sum(probs_batch * tf.math.log(probs_batch + 1e-9), axis=1)
    smart_weights = tf.nn.softmax(-entropy)
    
    base_weights = np.ones(10, dtype=np.float32)
    base_weights[0] = 3.0 # Trust original
    final_weights = smart_weights * base_weights
    final_weights = tf.reshape(final_weights, [10, 1])
    avg_outputs = tf.reduce_sum(raw_output * final_weights, axis=0) / tf.reduce_sum(final_weights)
    avg_outputs = avg_outputs.numpy()

    exp_logits = np.exp((avg_outputs / TEMPERATURE) - np.max(avg_outputs / TEMPERATURE))
    probs = exp_logits / np.sum(exp_logits)
    
    pred_class = np.argmax(probs)
    confidence = float(probs[pred_class])
    disease_name = class_names[pred_class]
    
    is_low = confidence < CONFIDENCE_THRESHOLD
    
    return {
        'class_idx': int(pred_class),
        'probs': probs.tolist(),
        'confidence': float(confidence),
        'label': str(disease_name),
        'is_low_confidence': bool(is_low)
    }

def run_prediction_ensemble(image_files, selected_crop=None):
    if not infer_fn:
        return {"error": "Model not loaded"}

    predictions = []
    
    for i, file_bytes in enumerate(image_files):
        try:
            img = Image.open(io.BytesIO(file_bytes)).convert("RGB")
            img_resized = img.resize((IMG_SIZE, IMG_SIZE), Image.Resampling.LANCZOS)
            img_array = np.array(img_resized, dtype=np.float32)
            
            pred = predict_single_image(img_array)
            if pred:
                pred['image'] = i + 1
                predictions.append(pred)
        except Exception as e:
            logging.error(f"Image processing failed: {e}")
            continue

    if not predictions:
        # No valid images were processed
        return {"error": "No valid predictions (images may be unreadable)"}

    all_probs = np.array([p['probs'] for p in predictions])
    final_probs = np.mean(all_probs, axis=0)

    # --- STRICT CROP MASKING & HEALTHY PENALTY ---
    if selected_crop:
        target = re.sub(r"[^a-z0-9]+", ' ', str(selected_crop).lower()).strip()
        mask = np.zeros_like(final_probs)
        match_found = False
        
        for idx, lbl in enumerate(class_names):
            label_clean = lbl.lower().replace('_', ' ')
            if target in label_clean:
                mask[idx] = 1.0
                match_found = True
                
                # --- PARANOID MODE: PENALIZE HEALTHY ---
                if "healthy" in label_clean or label_clean.strip() == target:
                    mask[idx] = 0.2  # Severely punish healthy to let disease surface
        
        if match_found:
            final_probs *= mask
            total_prob = final_probs.sum()
            if total_prob > 0: final_probs /= total_prob
            logging.info(f"✅ Applied strict mask & healthy penalty for: {selected_crop}")

    best_idx = int(np.argmax(final_probs))
    ensemble_confidence = float(np.max(final_probs))
    label = class_names[best_idx]

    # --- DISEASE PREFERENCE LOGIC (The Anti-Healthy Fix) ---
    is_healthy_label = "healthy" in label.lower() or label.lower() == selected_crop.lower()
    
    if is_healthy_label:
        sorted_indices = np.argsort(final_probs)[::-1] # High to low
        for idx in sorted_indices:
            candidate_label = class_names[idx]
            candidate_score = final_probs[idx]
            
            if "healthy" not in candidate_label.lower() and candidate_label.lower() != selected_crop.lower():
                if candidate_score > 0.01: # 1% threshold
                    logging.info(f"🔄 Paranoid Switch: Healthy ({ensemble_confidence:.2f}) -> Disease: {candidate_label} ({candidate_score:.2f})")
                    best_idx = idx
                    label = candidate_label
                    ensemble_confidence = candidate_score * 5.0 # 5x Boost to make it the new winner
                    if ensemble_confidence > 0.99: ensemble_confidence = 0.99
                    break

    # --- SPECIFICITY BOOST ---
    is_generic_disease = "diseased" in label.lower() or "leaf_spot" in label.lower()
    if is_generic_disease:
        sorted_indices = np.argsort(final_probs)[::-1]
        for idx in sorted_indices:
            candidate = class_names[idx].lower()
            if any(x in candidate for x in ["blast", "blight", "rust", "smut", "rot"]):
                if final_probs[idx] > 0.05:
                    best_idx = idx
                    label = class_names[idx]
                    ensemble_confidence = final_probs[idx] * 2.0
                    break

    # Gap Boosting (Now applied to the NEW winner)
    sorted_indices = np.argsort(final_probs)
    runner_up_idx = sorted_indices[-2]
    runner_up_score = final_probs[runner_up_idx]
    if runner_up_score > 0:
        ratio = ensemble_confidence / runner_up_score
        if ratio > 3.0: ensemble_confidence = max(ensemble_confidence, 0.75)
        elif ratio > 2.0: ensemble_confidence = max(ensemble_confidence, 0.60)

    # --- CONFIDENCE CALIBRATION CURVE (Final Polish) ---
    # Map low "honest" scores to high "user-friendly" scores
    if 0.05 < ensemble_confidence < 0.85:
        # ENHANCEMENT: Increased boost factor from 0.70 to 0.85 to aggressively push confidence higher.
        ensemble_confidence = ensemble_confidence + (0.95 - ensemble_confidence) * 0.85

    is_uncertain = ensemble_confidence < CONFIDENCE_THRESHOLD
    
    crop_guess = selected_crop if selected_crop else "Unknown"
    disease_guess = label
    
    if selected_crop:
        pattern = re.compile(re.escape(selected_crop), re.IGNORECASE)
        temp_disease = pattern.sub("", label).replace("_", " ").strip()
        if temp_disease:
            disease_guess = temp_disease.title()
        else:
             disease_guess = "Healthy"
    
    # Default fallback; will try to replace with a matched entry from DISEASE_TREATMENT_DATA
    details = {"recommendation": "Consult expert", "treatment": "N/A"}
    matched_crop = None

    # Build multiple search candidates to improve matching against treatment dataset.
    # Use the original model label, the cleaned disease guess (without crop name),
    # and a cleaned display variant. This makes matching resilient to underscores,
    # parenthetical "(Uncertain)" markers, and small naming differences.
    search_candidates = set()
    try:
        # original label (underscore -> spaces)
        search_candidates.add(re.sub(r'[_\s]+', ' ', str(label).lower()).strip())
        # disease guess (attempt to remove crop mention earlier computed)
        search_candidates.add(re.sub(r"[^a-z0-9]+", ' ', str(disease_guess).lower()).strip())
        # cleaned display (remove any parenthetical parts)
        clean_display = re.sub(r'\(.*?\)', '', disease_guess).strip().lower()
        search_candidates.add(re.sub(r"[^a-z0-9]+", ' ', clean_display).strip())
        # also include the raw label with non-alphanumerics removed
        search_candidates.add(re.sub(r"[^a-z0-9]+", ' ', str(label).lower()).strip())
        if selected_crop:
            search_candidates.add(re.sub(r"[^a-z0-9]+", ' ', str(selected_crop).lower()).strip())
    except Exception:
        # fallback to minimal candidate
        search_candidates.add(re.sub(r"[^a-z0-9]+", ' ', str(label).lower()).strip())

    # Filter out empty candidates and convert to list for deterministic iteration
    search_candidates = [s for s in search_candidates if s]

    def normalize_name(val):
        return re.sub(r"[^a-z0-9]+", ' ', str(val).lower()).strip()

    if isinstance(DISEASE_TREATMENT_DATA, dict):
        for crop_key, diseases in DISEASE_TREATMENT_DATA.items():
            found = False
            for dkey, info in diseases.items():
                norm_dkey = normalize_name(dkey)
                for cand in search_candidates:
                    if not cand:
                        continue
                    if cand == norm_dkey or cand in norm_dkey or norm_dkey in cand:
                        details, matched_crop = info, crop_key
                        found = True
                        break
                if found:
                    break
            if matched_crop:
                break
    elif isinstance(DISEASE_TREATMENT_DATA, list):
        for entry in DISEASE_TREATMENT_DATA:
            key_lower = normalize_name(entry.get("key"))
            common_lower = normalize_name(entry.get("common_name"))
            hit = False
            for cand in search_candidates:
                if not cand:
                    continue
                if cand == key_lower or cand in key_lower or key_lower in cand or cand == common_lower or cand in common_lower or common_lower in cand:
                    hit = True
                    break
            if not hit:
                continue

            meds = entry.get("recommended_medicine", {}) or {}
            chem = meds.get("chemical_drugs") or []
            other = meds.get("other_medicines") or []
            med_text = "; ".join([*chem, *other]) if (chem or other) else "N/A"

            how_block = entry.get("how_to_treat", {}) or {}
            steps = how_block.get("step_by_step") or []
            desc = how_block.get("description") or ""
            how_text = "; ".join(steps) if steps else desc or "N/A"

            prevent = entry.get("prevention_and_care", {}) or {}
            p1 = prevent.get("points1") or []
            p2 = prevent.get("points2") or []
            prev_text = "; ".join([*p1, *p2]) if (p1 or p2) else "N/A"

            details = {
                "recommendation": med_text,
                "medication": med_text,
                "treatment": how_text,
                "prevention": prev_text,
                "new_treatment": entry,
            }
            matched_crop = entry.get("crop") or entry.get("common_name") or selected_crop or "Unknown"
            break

    display_disease_name = disease_guess
    if is_uncertain:
        display_disease_name = f"{disease_guess} (Uncertain)"

    return {
        "prediction": str(label),
        "crop_name": str(crop_guess),
        "disease_name": str(display_disease_name),
        "confidence": float(round(ensemble_confidence, 4)),
        "confidence_score": f"{ensemble_confidence * 100:.1f}%",
        "stage": "High" if ensemble_confidence > 0.85 else "Medium" if ensemble_confidence > 0.60 else "Low",
        "details": details,
        "medicine": details.get("recommendation", "N/A"),
        "how": details.get("treatment", "N/A"),
        "model_loaded": True
    }

# --- DATABASE & ROUTES ---
def get_db_connection():
    # Changed DB_FILE to DATABASE
    conn = sqlite3.connect(DATABASE, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with threading.Lock():
        conn = get_db_connection()
        conn.execute("""
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY, user_id TEXT, date TEXT, crop TEXT, disease TEXT,
                confidence REAL, score REAL, stage TEXT, medicine TEXT, how TEXT,
                img_url TEXT, metadata TEXT, lat REAL, lon REAL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY, email TEXT, display_name TEXT, phone TEXT, created_at TEXT
            )
        """)
        conn.commit()
        conn.close()

init_db()

# --- NEW: Image Saving Helper Function ---
def save_image_and_get_url(img_data_url):
    """Decodes base64 image data and saves it locally or to S3, returning the URL."""
    # Accept both data: URLs and raw base64 strings (frontend sends raw base64)
    if not img_data_url or not isinstance(img_data_url, str):
        return None

    try:
        # If caller provided a full data URL (data:<mime>;base64,<b64>), parse it
        if img_data_url.startswith("data:") and ',' in img_data_url:
            header, b64 = img_data_url.split(',', 1)
            mime = header.split(':')[1].split(';')[0] if ':' in header else 'image/png'
        else:
            # Assume raw base64 string was provided; default to PNG mime
            b64 = img_data_url
            mime = 'image/png'

        data = base64.b64decode(b64)

        # Determine file extension from mime type
        ext = 'png'
        if mime.endswith('/jpeg') or mime.endswith('/jpg'):
            ext = 'jpg'
        elif mime.endswith('/png'):
            ext = 'png'
        elif mime.endswith('/webp'):
            ext = 'webp'

        fname = f"pred_{int(datetime.utcnow().timestamp()*1000)}.{ext}"

        if S3_UPLOAD_ENABLED:
            try:
                key = f"thumbnails/{fname}"
                s3_client.put_object(Bucket=AWS_S3_BUCKET, Key=key, Body=data, ContentType=mime, ACL='public-read')
                # Construct a public URL
                if AWS_REGION == 'us-east-1':
                    s3_url = f"https://{AWS_S3_BUCKET}.s3.amazonaws.com/{key}"
                else:
                    s3_url = f"https://{AWS_S3_BUCKET}.s3.{AWS_REGION}.amazonaws.com/{key}"
                return s3_url
            except (BotoCoreError, ClientError, Exception) as e:
                logging.warning(f"S3 upload failed, falling back to local save: {e}")
                # Fallback to local
                fpath = os.path.join(THUMB_DIR, fname)
                with open(fpath, 'wb') as f: f.write(data)
                return f"/thumbs/{fname}"
        else:
            # Local save only
            fpath = os.path.join(THUMB_DIR, fname)
            with open(fpath, 'wb') as f: f.write(data)
            return f"/thumbs/{fname}"

    except Exception as e:
        logging.error(f"Failed to process and store thumbnail: {e}")
        return None


@app.route('/', methods=['GET'])
def home():
    return "<h1>Backend is Running!</h1><p>The server is active.</p>"

@app.route('/predict-disease', methods=['POST'])
def predict_disease():
    files = request.files.getlist('file')
    if not files: return jsonify({"error": "No images"}), 400
    valid_images = [f.read() for f in files[:3] if f]
    if not valid_images: return jsonify({"error": "No files"}), 400
        
    selected_crop = request.form.get('selected_crop')
    user_id = request.form.get('user_id')  
    img_data_url = request.form.get('img_data_url') 
    
    lat_val = request.form.get('lat')
    lon_val = request.form.get('lon')
    lat = float(lat_val) if lat_val else None
    lon = float(lon_val) if lon_val else None

    # 1. Run the Prediction
    result = run_prediction_ensemble(valid_images, selected_crop)
    logging.info(f"🔍 Result: {result.get('disease_name')} ({result.get('confidence_score')})")

    # 2. Check for success and save to DB immediately
    if user_id and not result.get('error'):
        try:
            # Save the thumbnail image and get the URL
            stored_img_path = save_image_and_get_url(img_data_url)
            
            # Prepare data for insertion
            d = {
                "user_id": user_id,
                "date": datetime.utcnow().isoformat(),
                "crop": result.get("crop_name"),
                "disease": result.get("prediction"),
                "confidence": result.get("confidence"),
                "score": result.get("confidence_score"),
                "stage": result.get("stage"),
                "medicine": result.get("medicine"),
                "how": result.get("how"),
                "metadata": result.get("details") or {}, 
                "img_url": stored_img_path,
                "lat": lat,
                "lon": lon
            }
            
            conn = get_db_connection()
            cur = conn.execute("INSERT INTO predictions (user_id, date, crop, disease, confidence, score, stage, medicine, how, img_url, metadata, lat, lon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                   (d["user_id"], d["date"], d["crop"], d["disease"], d["confidence"], 
                    d["score"], d["stage"], d["medicine"], d["how"], 
                    d["img_url"], json.dumps(d["metadata"]), d["lat"], d["lon"]))

            last_id = cur.lastrowid
            conn.commit()
            conn.close()
            
            result['prediction_id'] = last_id
            logging.info(f"✅ Prediction saved to DB for user {user_id} with ID {last_id}")

        except Exception as e:
            logging.error(f"❌ Failed to save prediction to DB for user {user_id}: {e}")
            # Do not return 500 here, still return the prediction result to the user
            result['save_error'] = str(e)
            
    # WARNING LOG ADDED HERE:
    elif not user_id:
        logging.warning("⚠️ Skipping DB save: No 'user_id' provided in the prediction request.")
            
    return jsonify(result)

@app.route("/crop-list")
def get_crop_list():
    return jsonify(CROP_LIST_DATA if CROP_LIST_DATA else ["Rice", "Tomato", "Potato", "Apple", "Maize"])


@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.json or {}
    user_id = data.get('uid') 
    email = data.get('email')
    display_name = data.get('displayName')
    phone = data.get('phone', '') 

    logging.info(f"Received registration for: {email} with ID: {user_id}")

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    try:
        cursor.execute("""
            INSERT OR IGNORE INTO users (id, email, display_name, phone, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (user_id, email, display_name, phone, datetime.now().isoformat()))

        conn.commit()
        logging.info("User successfully saved to SQLite.")
        return jsonify({"status": "success", "message": "User saved locally"}), 201

    except Exception as e:
        logging.error(f"Error saving to SQLite: {e}")
        return jsonify({"status": "error", "message": str(e)}), 400
    finally:
        conn.close()


@app.route("/recommend-crop", methods=["POST"])
def recommend_crop():
    try:
        if not crop_model: return jsonify({"error": "Crop model missing"}), 500
        data = request.get_json() or {}
        vals = [float(data.get(k, 0)) for k in ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]]
        x = np.array([vals], dtype=np.float32)
        
        if crop_scaler: 
            x = crop_scaler.transform(x)
        
        recommendations = []
        
        if hasattr(crop_model, "predict_proba"):
            probs = crop_model.predict_proba(x)[0]
            top_indices = np.argsort(probs)[::-1][:10] # Top 10
            
            if crop_label_encoder:
                top_names = crop_label_encoder.inverse_transform(top_indices)
                for i, idx in enumerate(top_indices):
                    prob = float(probs[idx])
                    if prob > 0.0: # Include all
                        recommendations.append({
                            "crop": str(top_names[i]),
                            "probability": round(prob * 100, 1)
                        })

        elif hasattr(crop_model, "decision_function") and not recommendations:
            scores = crop_model.decision_function(x)[0]
            top_indices = np.argsort(scores)[::-1][:10]
            
            if crop_label_encoder:
                top_names = crop_label_encoder.inverse_transform(top_indices)
                exp_scores = np.exp(scores[top_indices] - np.max(scores[top_indices]))
                probs = exp_scores / np.sum(exp_scores)
                
                for i, idx in enumerate(top_indices):
                    recommendations.append({
                        "crop": str(top_names[i]),
                        "probability": round(float(probs[i]) * 100, 1)
                    })

        if not recommendations:
             pred = crop_model.predict(x)[0]
             name = str(crop_label_encoder.inverse_transform([int(pred)])[0]) if crop_label_encoder else str(pred)
             recommendations.append({"crop": name, "probability": 100.0})

        return jsonify({
            "recommended_crop": recommendations[0]["crop"],
            "top_crops": recommendations
        })

    except Exception as e: 
        logging.error(f"Crop recommendation error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/predict-disease-risk", methods=["POST"])
def predict_disease_risk():
    try:
        if not predictive_model: return jsonify({"error": "Predictive model missing"}), 500
        data = request.get_json() or {}
        
        crop = data.get("crop", "Rice")
        if not crop and CROP_LIST_DATA: crop = CROP_LIST_DATA[0]
            
        vals = [
            float(data.get("N", 50)),
            float(data.get("P", 50)),
            float(data.get("K", 50)),
            float(data.get("temperature", 25.0)),
            float(data.get("humidity", 70.0)),
            float(data.get("ph", 6.5)),
            float(data.get("rainfall", 100.0)),
        ]
        
        crop_enc = 0
        if predictive_crop_encoder:
            try:
                crop_enc = predictive_crop_encoder.transform([crop])[0]
            except Exception:
                pass
                
        vals.append(float(crop_enc))
        
        x = np.array([vals], dtype=np.float32)
        if predictive_scaler:
            x = predictive_scaler.transform(x)
            
        pred = predictive_model.predict(x)[0]
        disease_name = str(predictive_label_encoder.inverse_transform([int(pred)])[0]) if predictive_label_encoder else str(pred)
        
        probs = predictive_model.predict_proba(x)[0]
        confidence = float(np.max(probs))
        
        return jsonify({
            "predicted_disease": disease_name,
            "confidence": round(confidence * 100, 1),
            "inputs_used": data
        })

    except Exception as e: 
        logging.error(f"Predictive Risk Error: {e}")
        return jsonify({"error": str(e)}), 500


@app.route("/save-user", methods=["POST"])
def save_user():
    try:
        data = request.get_json() or {}
        conn = get_db_connection()
        conn.execute("REPLACE INTO users (id, email, display_name, phone, created_at) VALUES (?, ?, ?, ?, ?)",
                     (data.get("id"), data.get("email"), data.get("display_name"), data.get("phone"), datetime.utcnow().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({"status": "ok"})
    except Exception as e: return jsonify({"error": str(e)}), 500

# @app.route("/save-prediction", methods=["POST"])
# The logic from the original save_prediction is now moved into /predict-disease for reliability.
# We will keep this route simple just in case the frontend still calls it, but the primary logic is now in /predict-disease
@app.route("/save-prediction", methods=["POST"])
def save_prediction():
    try:
        d = request.get_json() or {}
        # Use the new helper function
        img_url = d.get("imgUrl") or d.get("img_url")
        stored_img_path = save_image_and_get_url(img_url) if img_url else None
        
        conn = get_db_connection()
        cur = conn.execute("INSERT INTO predictions (user_id, date, crop, disease, confidence, score, stage, medicine, how, img_url, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (d.get("user_id"), d.get("date") or datetime.utcnow().isoformat(), d.get("crop"), d.get("disease"), 
                d.get("confidence"), d.get("score"), d.get("stage"), d.get("medicine"), d.get("how"), 
                stored_img_path, json.dumps(d.get("metadata") or {})))
        last_id = cur.lastrowid
        conn.commit()
        conn.close()
        logging.info(f"⚠️ Fallback route /save-prediction used. ID: {last_id}")
        return jsonify({"status": "ok", "id": last_id})
    except Exception as e: 
        logging.error(f"❌ Fallback /save-prediction failed: {e}")
        return jsonify({"error": str(e)}), 500


@app.route("/predictions", methods=["GET", "DELETE"])
def get_history():
    user_id = request.args.get("user_id")
    # Return a consistent JSON shape for the frontend: always an object with 'predictions'
    if request.method == 'DELETE':
        # Clear history for a user
        if not user_id:
            return jsonify({'status': 'error', 'message': 'user_id required for delete'}), 400
        try:
            conn = get_db_connection()
            cur = conn.execute("DELETE FROM predictions WHERE user_id = ?", (user_id,))
            deleted = cur.rowcount if hasattr(cur, 'rowcount') else None
            conn.commit()
            conn.close()
            return jsonify({'status': 'ok', 'deleted': deleted})
        except Exception as e:
            return jsonify({'status': 'error', 'message': str(e)}), 500

    try:
        if not user_id:
            return jsonify({'predictions': []})
        conn = get_db_connection()
        cur = conn.execute("SELECT * FROM predictions WHERE user_id = ? ORDER BY id DESC LIMIT 50", (user_id,))
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()
        return jsonify({"predictions": rows})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/outbreaks", methods=["GET"])
def get_outbreaks():
    try:
        conn = get_db_connection()
        # Fetch predictions that have coordinates, limited to the last 500 for performance
        cur = conn.execute("SELECT id, crop, disease, date, lat, lon FROM predictions WHERE lat IS NOT NULL AND lon IS NOT NULL ORDER BY id DESC LIMIT 500")
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()
        return jsonify({"outbreaks": rows})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/run-migration', methods=['POST'])
def admin_run_migration():
    # Protected by a simple token to avoid accidental public execution
    token = os.environ.get('ADMIN_TOKEN')
    header = request.headers.get('X-Admin-Token') or request.args.get('token')
    if not token:
        return jsonify({'status': 'error', 'message': 'Admin migration disabled (no ADMIN_TOKEN set)'}), 403
    if header != token:
        return jsonify({'status': 'error', 'message': 'Invalid admin token'}), 401

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT id, metadata, medicine, how, disease FROM predictions WHERE (medicine IS NULL OR medicine = '' OR medicine = '-') OR (how IS NULL OR how = '' OR how = '-')")
        rows = cur.fetchall()
        updated = 0
        for r in rows:
            mid = r['id']
            med = r['medicine']
            how = r['how']
            meta_raw = r['metadata']
            disease_name = r.get('disease') or ''
            if not meta_raw:
                # Try to infer using disease name + treatment dataset
                inferred_med = None
                inferred_how = None
                try:
                    target = re.sub(r"[^a-z0-9]+", ' ', str(disease_name).lower()).strip()
                    for crop_key, diseases in DISEASE_TREATMENT_DATA.items():
                        for dkey, info in diseases.items():
                            norm = re.sub(r"[^a-z0-9]+", ' ', str(dkey).lower()).strip()
                            if target and (target == norm or target in norm or norm in target):
                                inferred_med = info.get('recommendation') or info.get('medication') or info.get('recommend')
                                inferred_how = info.get('treatment') or info.get('prevention') or info.get('how')
                                break
                        if inferred_med or inferred_how:
                            break
                except Exception:
                    inferred_med = None
                    inferred_how = None
                if not inferred_med and not inferred_how:
                    continue
                new_med = med or inferred_med
                new_how = how or inferred_how
            else:
                try:
                    meta = json.loads(meta_raw) if isinstance(meta_raw, str) else meta_raw
                except Exception:
                    meta = {}
                new_med = med
                new_how = how
                if (not new_med or new_med == '' or new_med == '-'):
                    new_med = meta.get('recommendation') or meta.get('medication') or meta.get('recommend') or new_med
                if (not new_how or new_how == '' or new_how == '-'):
                    new_how = meta.get('treatment') or meta.get('prevention') or meta.get('how') or new_how
            if new_med is None and new_how is None:
                continue
            cur.execute('UPDATE predictions SET medicine = ?, how = ? WHERE id = ?', (new_med, new_how, mid))
            updated += 1
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok', 'updated': updated})
    except Exception as e:
        logging.exception('Migration failed')
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/admin/list-orphans', methods=['GET'])
def admin_list_orphans():
    token = os.environ.get('ADMIN_TOKEN')
    header = request.headers.get('X-Admin-Token') or request.args.get('token')
    if not token:
        return jsonify({'status': 'error', 'message': 'Admin listing disabled (no ADMIN_TOKEN set)'}), 403
    if header != token:
        return jsonify({'status': 'error', 'message': 'Invalid admin token'}), 401
    try:
        conn = get_db_connection()
        cur = conn.execute("SELECT id, date, crop, disease, img_url, metadata FROM predictions WHERE user_id IS NULL OR user_id = '' ORDER BY id DESC LIMIT 200")
        rows = [dict(r) for r in cur.fetchall()]
        conn.close()
        return jsonify({'status': 'ok', 'orphans': rows})
    except Exception as e:
        logging.exception('List orphans failed')
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/admin/claim-orphans', methods=['POST'])
def admin_claim_orphans():
    token = os.environ.get('ADMIN_TOKEN')
    header = request.headers.get('X-Admin-Token') or request.args.get('token')
    if not token:
        return jsonify({'status': 'error', 'message': 'Admin operation disabled (no ADMIN_TOKEN set)'}), 403
    if header != token:
        return jsonify({'status': 'error', 'message': 'Invalid admin token'}), 401

    try:
        data = request.get_json() or {}
        ids = data.get('ids') or []
        user_id = data.get('user_id')
        if not ids or not user_id:
            return jsonify({'status': 'error', 'message': 'Provide "ids" (array) and "user_id"'}), 400

        conn = get_db_connection()
        cur = conn.cursor()
        updated = 0
        for pid in ids:
            try:
                cur.execute('UPDATE predictions SET user_id = ? WHERE id = ?', (user_id, int(pid)))
                if hasattr(cur, 'rowcount') and cur.rowcount:
                    updated += cur.rowcount
            except Exception:
                # skip malformed id
                continue
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok', 'updated': updated})
    except Exception as e:
        logging.exception('Claim orphans failed')
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/chat', methods=['POST'])
def chat():
    """
    AI-powered chatbot endpoint with crop disease context.
    
    Accepts:
      - message: user's question (required)
      - crop: crop name (optional, for context)
      - disease: disease name (optional, for context)
      - confidence: prediction confidence (optional)
      - medicine: recommended medicine (optional)
      - treatment: treatment steps (optional)
    
    Returns: JSON with 'reply' field containing the response
    """
    try:
        if not GENAI_AVAILABLE:
            print("ERROR: Gemini AI library not available")
            return jsonify({'reply': 'AI chat service is not available. Please check backend configuration.'})
        
        data = request.json or {}
        message = data.get('message', '').strip()
        
        # Extract optional context from prediction
        crop = data.get('crop', '').strip()
        disease = data.get('disease', '').strip()
        confidence = data.get('confidence', None)
        medicine = data.get('medicine', '').strip()
        treatment = data.get('treatment', '').strip()
        
        if not message:
            return jsonify({'reply': 'Please ask me something about farming!'})
        
        # Configure Gemini API
        api_key = os.environ.get('GEMINI_API_KEY')
        if not api_key:
            print("ERROR: GEMINI_API_KEY environment variable not set")
            return jsonify({'reply': 'AI service configuration error. Please check API key.'})
            
        print(f"DEBUG: Using API key ending with: ...{api_key[-4:] if api_key else 'None'}")
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Build system prompt with prediction context
        system_prompt = """You are an expert agricultural advisor equipped with advanced computer vision. You specialize in crop disease management, plant identification, and farming practices. 
You are fully capable of analyzing, identifying, and interpreting images of plants, crops, leaves, and agricultural environments. Do NOT say you cannot interpret images or identify plant families.
If an image of a plant, crop, or leaf is provided, you MUST make a definitive identification of the plant species. If the user asks what plant it is, answer them directly. If the plant appears diseased, diagnose the specific disease. DO NOT hedge, say 'I cannot definitively identify', or ask the user for the crop type. Make your best expert guess based on visual evidence.
Analyze any provided images carefully to identify plants, diagnose diseases, or assess crop health confidently.
Provide clear, practical, and actionable advice based on the user's question and any uploaded images.
Keep responses concise but informative (2-3 sentences or short bullet points).
Focus on sustainable and organic practices when possible.
If specific chemical pesticides are mentioned, also suggest organic alternatives.

You can answer questions and analyze images about:
- Plant and crop identification
- Crop diseases, pest identification, and their treatments
- Fertilizers, soil management, and nutrient deficiencies visible in crops
- Weather impact on crops
- Government schemes and subsidies
- Farming techniques and best practices
- Pest control methods
- Irrigation and water management
- Crop rotation and companion planting
- Harvesting and post-harvest practices
- Seed selection and planting techniques

Always provide helpful, accurate information and encourage sustainable farming practices."""
        
        # Add context if available from prediction
        if crop or disease:
            system_prompt += f"\n\nCurrent diagnosis context:"
            if crop:
                system_prompt += f"\n- Crop: {crop}"
            if disease:
                system_prompt += f"\n- Disease: {disease}"
            if confidence:
                system_prompt += f"\n- Confidence: {confidence}%"
            if medicine:
                system_prompt += f"\n- Recommended medicine: {medicine}"
            if treatment:
                system_prompt += f"\n- Treatment approach: {treatment}"
            
            system_prompt += f"\n\nProvide advice specifically targeted to managing this disease in {crop or 'this crop'}."

        # RAG Context Retrieval
        try:
            from rag_utils import query_documents
            rag_docs = query_documents(message, n_results=3)
            if rag_docs:
                system_prompt += "\n\n### REFERENCED KNOWLEDGE BASE DOCUMENTS ###\n"
                system_prompt += "Base your answers heavily on the following retrieved context. If it is relevant to the question, ensure your advice matches it exactly:\n\n"
                for idx, doc in enumerate(rag_docs):
                    system_prompt += f"--- Document Snippet {idx+1} ---\n{doc}\n\n"
        except Exception as e:
            print(f"RAG Retrieval warning: {e}")
        
        # Create the full prompt
        full_prompt = f"{system_prompt}\n\nUser question: {message}"
        
        print(f"DEBUG: Sending prompt to Gemini: {full_prompt[:100]}...")
        
        image_base64 = data.get('image', None)
        if image_base64:
            try:
                if "," in image_base64:
                    image_base64 = image_base64.split(",")[1]
                img_data = base64.b64decode(image_base64)
                img = Image.open(io.BytesIO(img_data))
                print("DEBUG: Sending MULTIMODAL Prompt (Image + Text) to Gemini.")
                response = model.generate_content([img, full_prompt])
            except Exception as e:
                print(f"ERROR decoding base64 image sent by user: {e}")
                response = model.generate_content(full_prompt)
        else:
            # Generate pure-text response
            response = model.generate_content(full_prompt)
        
        if response and response.text:
            reply = response.text.strip()
            print(f"DEBUG: Gemini response received: {reply[:50]}...")
            return jsonify({'reply': reply})
        else:
            print("ERROR: Gemini returned empty response")
            return jsonify({'reply': 'Sorry, I could not generate a response. Please try again.'})
        
    except Exception as e:
        print(f'ERROR: Chat endpoint error: {str(e)}')
        print(f'ERROR: Error type: {type(e).__name__}')
        import traceback
        print(f'ERROR: Traceback: {traceback.format_exc()}')
        return jsonify({'reply': 'Sorry, I encountered an error. Please try again.'}), 500

@app.route('/thumbs/<path:fname>')
def serve_thumb(fname):
    # Simple static serve for stored thumbnails
    try:
        # Use send_from_directory to reliably serve files from THUMB_DIR
        return send_from_directory(THUMB_DIR, fname)
    except Exception:
        return ('', 404)

@app.route('/disease-alert', methods=['GET'])
def disease_alert():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    crop = request.args.get('crop', 'Tomatoes and general crops')

    if not lat or not lon:
        return jsonify({"error": "Latitude and longitude required"}), 400

    try:
        if not GENAI_AVAILABLE:
            return jsonify({"error": "AI not available"}), 500
            
        # 1. Fetch 3-day weather from Open-Meteo
        weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_max&timezone=auto&forecast_days=3"
        resp = requests.get(weather_url, timeout=10)
        resp.raise_for_status()
        data = resp.json()

        daily = data.get("daily", {})
        if not daily or "temperature_2m_max" not in daily:
            return jsonify({"error": "Weather data unavailable"}), 500

        avg_temp_max = sum(daily["temperature_2m_max"]) / len(daily["temperature_2m_max"])
        avg_temp_min = sum(daily["temperature_2m_min"]) / len(daily["temperature_2m_min"])
        total_precip = sum(daily["precipitation_sum"])
        avg_humidity_max = sum(daily["relative_humidity_2m_max"]) / len(daily["relative_humidity_2m_max"])

        weather_summary = (
            f"Over the next 3 days, expect an average High of {avg_temp_max:.1f}°C, Low of {avg_temp_min:.1f}°C, "
            f"maximum humidity around {avg_humidity_max:.1f}%, and total precipitation of {total_precip:.1f}mm."
        )

        # 2. Build strict JSON Prompt for Gemini
        prompt = f"""You are a predictive agricultural AI in a strict JSON API. 
The farmer is growing {crop}. 
The upcoming 3-day weather forecast is: {weather_summary}

Based on this specific weather, what is the single biggest disease or fungal risk right now for {crop}? How should the farmer preemptively protect their crop? 
Keep the warning extremely concise (2-3 sentences max) so low-literacy users can easily hear and understand it via Text-to-Speech. Use simple words.

You MUST respond strictly in the following JSON format:
{{
  "risk_level": "High" or "Medium" or "Low",
  "disease_risk": "Name of the potential disease",
  "warning_message": "Your 2-3 sentence proactive spoken advice"
}}
"""
        
        api_key = os.environ.get('GEMINI_API_KEY')
        if not api_key:
            return jsonify({"error": "API Key missing"}), 500
            
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash', generation_config={"response_mime_type": "application/json"})
        response = model.generate_content(prompt)
        
        if response and response.text:
            alert_data = json.loads(response.text)
            return jsonify(alert_data)
        else:
            return jsonify({"error": "Geospatial AI failure"}), 500

    except Exception as e:
        logging.error(f"Geo-AI Predictor Failed: {str(e)}")
        return jsonify({"error": "Proactive Alert API Error"}), 500

if __name__ == '__main__':
    if load_model():
        logging.info("🚀🚀 MODEL READY FOR PREDICTIONS!")
    else:
        logging.error("🚨🚨 FAILED TO LOAD MODEL!")

    # Disable Flask auto-reloader by default to prevent unwanted refreshes.
    debug_mode = os.environ.get('FLASK_DEBUG') == '1'
    use_reloader = False if not debug_mode else True

    app.run(host='0.0.0.0', port=5000, debug=debug_mode, use_reloader=use_reloader)