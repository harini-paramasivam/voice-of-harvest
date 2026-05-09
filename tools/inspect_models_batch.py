#!/usr/bin/env python3
# inspect_models_batch.py
# Usage:
#   python inspect_models_batch.py "path1" "path2" ...
# Example:
#   python inspect_models_batch.py "K:\\Project\\New_Training_Results\\Models\\best_model_saved" "K:\\Project\\New_Training_Results\\Models\\best_model.h5"

import sys, os, json, traceback
from pathlib import Path

MODEL_PATHS = sys.argv[1:] if len(sys.argv) > 1 else []
if not MODEL_PATHS:
    print("Provide one or more model paths as arguments.")
    sys.exit(2)

out = []
try:
    import numpy as np
    import tensorflow as tf
    TF_VER = tf.__version__
except Exception as e:
    print("Failed to import TensorFlow or numpy:", e)
    raise


def try_keras_load(p):
    try:
        m = tf.keras.models.load_model(p)
        info = {"loaded": True, "type": "keras", "inputs": [], "outputs": []}
        try:
            for i, inp in enumerate(m.inputs or []):
                info["inputs"].append({"shape": getattr(inp, "shape", None), "dtype": str(getattr(inp, "dtype", None)), "name": getattr(inp, "name", None)})
            for o in (m.outputs or []):
                info["outputs"].append({"shape": getattr(o, "shape", None), "dtype": str(getattr(o, "dtype", None)), "name": getattr(o, "name", None)})
        except Exception:
            pass
        return True, info, None
    except Exception as e:
        return False, None, traceback.format_exc()


def try_saved_model_load(p):
    try:
        loaded = tf.saved_model.load(p)
        info = {"loaded": True, "type": "saved_model", "obj_type": str(type(loaded)), "signatures": None, "callable": callable(loaded)}
        try:
            sigs = getattr(loaded, "signatures", None)
            if sigs and isinstance(sigs, dict):
                info["signatures"] = list(sigs.keys())
        except Exception:
            info["signatures"] = None
        return True, loaded, info, None
    except Exception as e:
        return False, None, None, traceback.format_exc()


def try_signature_call(loaded, attempt_shapes=[(1,224,224,3)]):
    # Find a callable signature
    sig = None
    sigs = getattr(loaded, "signatures", None) or {}
    if isinstance(sigs, dict) and "serving_default" in sigs:
        sig = sigs["serving_default"]
        sig_name = "serving_default"
    elif isinstance(sigs, dict) and len(sigs) > 0:
        k = list(sigs.keys())[0]
        sig = sigs[k]
        sig_name = k
    elif callable(loaded):
        sig = loaded
        sig_name = "__call__ (loaded)"
    elif callable(getattr(loaded, "__call__", None)):
        sig = loaded.__call__
        sig_name = "__call__"
    else:
        return {"callable": False, "reason": "No callable signature found", "test_results": None}

    results = {"callable": True, "signature_used": sig_name, "test_results": []}
    for shape in attempt_shapes:
        try:
            import tensorflow as tf
            test_in = tf.convert_to_tensor(np.zeros(shape, dtype=np.float32))
            # try positional
            try:
                out = sig(test_in)
                results["test_results"].append({"shape": shape, "mode": "positional", "ok": True, "out_type": str(type(out))})
                continue
            except Exception as e_pos:
                # try several common kwarg names
                ok = False
                for candidate in ("input_1","inputs","input","images","image_tensor","x"):
                    try:
                        out = sig(**{candidate: test_in})
                        results["test_results"].append({"shape": shape, "mode": "named", "key": candidate, "ok": True, "out_type": str(type(out))})
                        ok = True
                        break
                    except Exception:
                        pass
                if not ok:
                    results["test_results"].append({"shape": shape, "mode": "both_failed", "ok": False, "error": repr(e_pos)})
        except Exception as e:
            results["test_results"].append({"shape": shape, "mode": "tf_conversion_failed", "ok": False, "error": repr(e)})
    return results

for p in MODEL_PATHS:
    row = {"path": p, "exists": os.path.exists(p)}
    if not os.path.exists(p):
        row["status"] = "missing"
        out.append(row); continue

    # Try Keras load if file extension suggests Keras or HDF5
    ext = Path(p).suffix.lower()
    if ext in (".h5", ".keras") or os.path.isfile(p) and ext in (".h5", ".keras"):
        ok, info, tb = try_keras_load(p)
        row["keras_load_ok"] = ok
        row["keras_info"] = info
        row["keras_traceback"] = tb
        if ok:
            row["status"] = "keras_ok"
            out.append(row); continue

    # Try load_model for directories too (some Keras v3 .keras can be directories)
    ok, info, tb = try_keras_load(p)
    row["keras_load_ok"] = ok
    row["keras_info"] = info
    row["keras_traceback"] = tb

    if ok:
        row["status"] = "keras_ok"
        out.append(row)
        continue

    # Try tf.saved_model.load
    ok2, loaded, info2, tb2 = try_saved_model_load(p)
    row["saved_model_load_ok"] = ok2
    row["saved_model_info"] = info2
    row["saved_model_traceback"] = tb2

    if not ok2:
        row["status"] = "unloadable"
        out.append(row)
        continue

    # If loaded, attempt to call a signature with common input shapes
    call_res = try_signature_call(loaded, attempt_shapes=[(1,224,224,3), (1,256,256,3)])
    row["signature_test"] = call_res
    row["status"] = "saved_model_callable" if call_res.get("callable") else "saved_model_no_callable"
    out.append(row)

# Print a concise summary and write JSON report
summary = { "tensorflow_version": TF_VER, "checked": len(MODEL_PATHS), "results": out }
print(json.dumps(summary, indent=2, default=str))

# Save to report file
report_path = os.path.join(os.getcwd(), "inspect_models_report.json")
with open(report_path, "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2, ensure_ascii=False)
print("\nReport saved to", report_path)
