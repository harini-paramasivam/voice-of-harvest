import tensorflow as tf
import os, sys, json
p = r"K:\Project\New_Training_Results\Models\best_model_saved"
print('Model path:', p)
print('Exists:', os.path.exists(p))

# Try tf.keras.models.load_model
try:
    print('\nTrying tf.keras.models.load_model...')
    m = tf.keras.models.load_model(p)
    print('Keras load: SUCCESS')
    try:
        print('Model inputs:', getattr(m, 'inputs', None))
        print('Model outputs:', getattr(m, 'outputs', None))
    except Exception as e:
        print('Failed to inspect keras model IO:', e)
except Exception as e:
    print('Keras load failed:', repr(e))

# Try tf.saved_model.load
try:
    print('\nTrying tf.saved_model.load...')
    loaded = tf.saved_model.load(p)
    print('tf.saved_model.load type:', type(loaded))
    sigs = getattr(loaded, 'signatures', None)
    print('signatures attribute present:', bool(sigs))
    if sigs:
        try:
            keys = list(sigs.keys())
            print('Signature keys:', keys)
            for k in keys:
                try:
                    fn = sigs[k]
                    print('\nSignature:', k)
                    try:
                        print('  concrete functions:', getattr(fn, 'structured_input_signature', None))
                    except Exception as e:
                        print('  failed to get structured_input_signature:', e)
                except Exception as e:
                    print('  failed to inspect signature', k, e)
        except Exception as e:
            print('Failed listing signatures:', e)
    else:
        print('No signatures found; checking callability...')
        print('callable(loaded):', callable(loaded))
        call = getattr(loaded, '__call__', None)
        print('__call__ present and callable?:', callable(call))

    # List attributes
    print('\nAttributes of loaded object:')
    for a in dir(loaded):
        if a.startswith('_'): continue
        print(' -', a)

except Exception as e:
    print('tf.saved_model.load failed:', repr(e))

# Try saved_model_cli if available
try:
    from tensorflow.python.tools import saved_model_cli
    print('\nSavedModel CLI available')
    print('Listing meta graph and signature defs:')
    try:
        saved_model_cli.show('--dir', p, '--all')
    except Exception as e:
        print('saved_model_cli.show error:', e)
except Exception as e:
    print('\nsaved_model_cli not available:', e)

print('\nDone')
