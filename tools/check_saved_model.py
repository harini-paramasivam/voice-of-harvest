import tensorflow as tf
import numpy as np
import sys
p = r"K:\Project\New_Training_Results\Models\best_model_saved"
print('MODEL PATH:', p)
try:
    m = tf.saved_model.load(p)
    print('Loaded object type:', type(m))
    sigs = getattr(m, 'signatures', None)
    print('Signatures:', list(sigs.keys()) if isinstance(sigs, dict) else sigs)
    # Try calling with a simple tensor
    t = tf.convert_to_tensor(np.zeros((1,224,224,3), dtype=np.float32))
    try:
        out = None
        if callable(m):
            out = m(t)
        else:
            call = getattr(m, '__call__', None)
            if callable(call):
                out = call(t)
            else:
                # try serving_default signature
                if isinstance(sigs, dict) and 'serving_default' in sigs:
                    out = sigs['serving_default'](t)
                elif isinstance(sigs, dict) and len(sigs) > 0:
                    out = list(sigs.values())[0](t)
        print('Call output type:', type(out))
    except Exception as e:
        print('Call error:', repr(e))
except Exception as e:
    print('Load error:', repr(e))
    sys.exit(2)
