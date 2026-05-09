import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { apiFetch, getApiBaseSync } from "../utils/apiBase";

// Safe dev/debug toggle: raw server response is hidden by default in production.
// To enable locally, set `localStorage.setItem('showPredictionHistoryRaw','1')` in the browser.
const SHOW_RAW_HISTORY = (() => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development') return true;
  } catch (e) {}
  try {
    return localStorage.getItem('showPredictionHistoryRaw') === '1';
  } catch (e) {
    return false;
  }
})();

const styles = {
  bg: { minHeight: "100vh", minWidth: "100vw", background: "#6B8E23 ", position: "fixed", top: 0, left: 0, zIndex: -1 },
  topRight: { position: "fixed", top: 22, right: 44, display: "flex", gap: "18px", zIndex: 10 },
  backBtn: { background: "#fff", color: "#166534", border: "none", padding: "8px 18px", borderRadius: "100px", fontWeight: 700, cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)", fontSize: "1.02rem", display: 'flex', alignItems: 'center', gap: 8 },
  container: { minHeight: "100vh", minWidth: "100vw", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0", overflowX: "hidden", position: "relative", zIndex: 1 },
  card: { width: 1000, maxWidth: "97vw", minHeight: 370, background: "#fff", borderRadius: 22, boxShadow: "0 8px 36px rgba(34,197,94,.11)",
    padding: "34px 26px 30px 26px", marginTop: 18, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" },
  title: { fontSize: "1.55rem", fontWeight: 700, color: "#159d22", marginBottom: 24, letterSpacing: ".8px" },
  table: { width: "100%", borderCollapse: "separate", borderSpacing: "0 8px", background: "transparent", fontSize: "1rem" },
  th: { background: "#e7fae4", color: "#179033", fontWeight: 700, border: "none", padding: "16px", fontSize: "0.95rem", firstChild: { borderTopLeftRadius: 10 }, lastChild: { borderTopRightRadius: 10 } },
  tr: { background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", transition: "transform 0.1s" },
  td: { textAlign: "center", border: "none", padding: "15px 11px", fontSize: "0.95rem", verticalAlign: "middle", borderTop: "1px solid #f0f0f0", borderBottom: "1px solid #f0f0f0" },
  img: { width: 60, height: 60, objectFit: "cover", borderRadius: 9, border: "2px solid #cbffc2", background: "#f7fff8", margin: "0 auto" },
  empty: { color: "#888", fontSize: "1.11rem", marginTop: 32, fontStyle: "italic" },
  clearBtn: { padding: "8px 16px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#b91c1c", cursor: "pointer",
    fontWeight: 600, fontSize: "0.9rem", marginRight: 10, display: 'flex', alignItems: 'center', gap: 6 },
  refreshBtn: { padding: "8px 16px", borderRadius: 8, border: "none", background: "#dcfce7", color: "#166534", cursor: "pointer",
    fontWeight: 600, fontSize: "0.9rem", display: 'flex', alignItems: 'center', gap: 6 },
  actionRow: { display: "flex", justifyContent: "flex-end", width: "100%", marginBottom: 16 }
};

// turn a paragraph into bullet points (keeps clauses intact)
function toBullets(text) {
  if (!text) return [];
  return String(text)
    .split(/(?:[;\n\-•]+)|(?:\.(?:\s|$))/)
    .map(t => t.trim())
    .filter(t => t.length > 0);
}

// Helper: Sanitize/Format rows
function sanitizeRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map(item => {
    const obj = item || {};

    // Safely parse metadata if it's a string
    let meta = {};
    try {
      if (obj.metadata && typeof obj.metadata === 'string') meta = JSON.parse(obj.metadata);
      else if (obj.metadata) meta = obj.metadata;
    } catch (e) {
      meta = {};
    }

    // Handle confidence/score variations (accept 0.85 or 85 formats)
    let scoreVal = 0;
    try {
      if (obj.score !== undefined && obj.score !== null) scoreVal = Number(obj.score);
      else if (obj.confidence !== undefined && obj.confidence !== null) {
        const c = Number(obj.confidence);
        scoreVal = Number.isFinite(c) ? (c <= 1.5 ? c * 100.0 : c) : 0;
      }
    } catch (e) {
      scoreVal = 0;
    }

    // Normalize to percentage (if value looks like fraction e.g. 0.85)
    let scorePercent = 0;
    try {
      if (Number.isFinite(Number(scoreVal))) {
        const n = Number(scoreVal);
        scorePercent = n <= 1.5 ? n * 100.0 : n;
      }
    } catch (e) {
      scorePercent = 0;
    }

    const medText = obj.medicine || meta.medicine || "-";
    const howText = obj.how || meta.how || "-";

    // Normalize img URL
    let img = obj.imgUrl || obj.img_url || null;
    try {
      if (img && typeof img === 'string') {
        const trimmed = img.trim();
        if (/^data:|^blob:|^https?:\/\//i.test(trimmed)) {
          img = trimmed;
        } else if (trimmed.startsWith('/thumbs')) {
          const base = getApiBaseSync() || '';
          img = (base.replace(/\/$/, '') || '') + trimmed;
        } else if (trimmed.startsWith('thumbs/')) {
          const base = getApiBaseSync() || '';
          img = (base.replace(/\/$/, '') || '') + '/' + trimmed;
        } else if (trimmed.indexOf('/static/thumbs/') !== -1) {
          const fname = trimmed.split('/static/thumbs/').pop();
          const base = getApiBaseSync() || '';
          img = (base.replace(/\/$/, '') || '') + '/thumbs/' + fname;
        } else {
          img = trimmed;
        }
      }
    } catch (e) {
      // ignore and keep original
    }

    return {
      id: obj.id || Math.random().toString(36),
      date: obj.date || new Date().toISOString(),
      imgUrl: img,
      crop: obj.crop || obj.crop_name || obj.cropType || '',
      disease: obj.disease || obj.prediction || obj.disease_name || '-',
      // `score` used for numeric operations (rounded integer percent)
      score: Number.isFinite(Number(scorePercent)) ? Math.round(Number(scorePercent)) : 0,
      stage: obj.stage || (meta && meta.stage) || '-',
      medicine: medText,
      how: howText,
      // Prefer any precomputed display string, otherwise format to one decimal place
      displayScore: obj.displayScore || (Number.isFinite(Number(scorePercent)) ? `${Math.round(Number(scorePercent) * 10) / 10}%` : '0%'),
      metadata: meta,
    };
  });
}
// loadHistory: fetch server entries and merge with session entries
function PredictionHistory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [rawResponse, setRawResponse] = useState(null);
  const [sessionCount, setSessionCount] = useState(0);

  async function loadHistory(uid) {
  setError("");
  setLoading(true);
  // If no signed-in user, try to show session entries first and prompt sign-in otherwise.
  if (!uid) {
    try {
      const raw = sessionStorage.getItem("predictionHistorySession");
      try { console.debug('[History] session raw=', raw ? '[present]' : '[empty]'); } catch (e) {}
      try { setSessionCount(raw ? (JSON.parse(raw) || []).length : 0); } catch (e) { setSessionCount(0); }
      if (raw) {
        const arr = JSON.parse(raw) || [];
        try { console.debug('[History] session arr length=', Array.isArray(arr) ? arr.length : typeof arr); } catch (e) {}
        if (Array.isArray(arr) && arr.length > 0) {
          setHistory(sanitizeRows(arr));
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      try { console.error('[History] session read error', e); } catch (er) {}
      // ignore parse errors
    }

    setHistory([]);
    setError("Please sign in to view your prediction history.");
    setLoading(false);
    return;
  }

    // Signed-in user: fetch server history and merge with local session entries (if any)
    try {
      const url = `/predictions?user_id=${encodeURIComponent(uid)}`;
      const base = getApiBaseSync();
      const resp = await apiFetch(url);
      if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
      const json = await resp.json();
      try { setRawResponse({ url: base + url, body: json }); } catch (e) {}

      const serverArr = Array.isArray(json.predictions) ? json.predictions : [];
      try { console.debug('[History] serverArr length=', serverArr.length); } catch (e) {}

      // read session entries (local recent predictions)
      let sessionArr = [];
      try {
        const raw = sessionStorage.getItem("predictionHistorySession");
        if (raw) sessionArr = JSON.parse(raw) || [];
        try { setSessionCount(Array.isArray(sessionArr) ? sessionArr.length : 0); } catch (e) { setSessionCount(0); }
      } catch (e) { sessionArr = []; }
      try { console.debug('[History] sessionArr length=', Array.isArray(sessionArr) ? sessionArr.length : typeof sessionArr); } catch (e) {}

      // expose session entries in rawResponse to help debugging in the UI
      try {
        setRawResponse({ url: base + url, body: json, sessionArr });
      } catch (e) {}

      // Merge: prefer server entries but include local session ones; dedupe by id/imgUrl/date
      const combined = [];
      if (Array.isArray(sessionArr)) combined.push(...sessionArr);
      if (Array.isArray(serverArr)) combined.push(...serverArr);

      const seen = new Set();
      const deduped = [];
      for (const it of combined) {
        const key = (it && (it.id || it.imgUrl || it.img_url || it.date)) ? String(it.id || it.imgUrl || it.img_url || it.date) : JSON.stringify(it);
        if (seen.has(key)) continue;
        seen.add(key);
        deduped.push(it);
      }

      // sort by date (newest first) when possible
      deduped.sort((a, b) => {
        const da = a && a.date ? new Date(a.date) : new Date(0);
        const db = b && b.date ? new Date(b.date) : new Date(0);
        return db - da;
      });

      try { console.debug('[History] deduped length=', deduped.length); } catch (e) {}
      setHistory(sanitizeRows(deduped));
    } catch (e) {
      console.error("Fetch history error:", e);
      // On server failure, fall back to session entries if available
      try {
        const raw = sessionStorage.getItem("predictionHistorySession");
        if (raw) {
          const arr = JSON.parse(raw) || [];
          if (Array.isArray(arr) && arr.length > 0) {
            setHistory(sanitizeRows(arr));
            setLoading(false);
            return;
          }
        }
      } catch (e2) {}
      setError("Could not fetch history from server.");
      setHistory([]);
    } finally {
      setLoading(false);
    }
    
  }

  async function fetchRawResponse() {
    try {
      const uid = auth?.currentUser?.uid || null;
      if (!uid) {
        setRawResponse({ error: 'no user signed in' });
        return;
      }
      const url = `/predictions?user_id=${encodeURIComponent(uid)}`;
      const resp = await apiFetch(url);
      if (!resp.ok) {
        setRawResponse({ error: `server returned ${resp.status}` });
        return;
      }
      const json = await resp.json();
      setRawResponse({ url: getApiBaseSync() + url, body: json });
    } catch (e) {
      setRawResponse({ error: String(e) });
    }
  }

  useEffect(() => {
    // Subscribe to auth state and load history when available
    let unsub = null;
    try {
      unsub = auth.onAuthStateChanged((user) => {
        try { console.debug('[History] auth.onAuthStateChanged user.uid=', user?.uid || null); } catch (e) {}
        loadHistory(user?.uid || null);
      });
    } catch (e) {
      // ignore
    }

    // Also listen for other parts of the app signalling that predictions changed
    const onUpdated = () => {
      try {
        const uid = auth?.currentUser?.uid || null;
        // Always reload history (session fallback will be used when uid is null)
        loadHistory(uid);
      } catch (e) {}
    };
    window.addEventListener('predictions:updated', onUpdated);

    // Trigger an initial load in case auth.onAuthStateChanged fires after mount
    try { loadHistory(auth?.currentUser?.uid || null); } catch (e) {}

    return () => {
      try { if (typeof unsub === 'function') unsub(); } catch (e) {}
      try { window.removeEventListener('predictions:updated', onUpdated); } catch (e) {}
    };
  }, []);
  

  async function clearHistory() {
    if (!window.confirm("Are you sure you want to delete your history?")) return;

    const uid = auth?.currentUser?.uid || null;
    if (!uid) {
      // Nothing persisted for anonymous users in this flow
      setHistory([]);
      alert("No persisted history to delete. Please sign in to delete server-stored history.");
      return;
    }

    try {
      const resp = await apiFetch(`/predictions?user_id=${encodeURIComponent(uid)}`, { method: 'DELETE' });
      if (resp.ok) {
        const json = await resp.json();
        setHistory([]);
        alert('History cleared on server.');
      } else {
        throw new Error(`Server returned ${resp.status}`);
      }
    } catch (e) {
      console.error('Failed to clear history:', e);
      alert('Failed to clear history on server.');
    }
  }

  const labels = {
    title: "Prediction History",
    noPredictions: "No history found. Try analyzing a crop first!",
  };

  if (loading) {
    return (
      <>
        <div style={styles.bg}></div>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.title}>{labels.title}</div>
            <div style={styles.empty}>
              <span style={{ marginRight: 8 }}>↺</span>
              Loading your data...
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div style={styles.bg}></div>

      <div style={styles.container}>
          <div style={styles.topRight}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}> 
            <span style={{ fontSize: 18, marginRight: 6 }}>←</span>Back
          </button>
        </div>

        <div style={styles.card}>
          <div style={styles.title}>{labels.title}</div>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 8 }}>Signed-in UID: {auth.currentUser?.uid || 'not signed in'}</div>

          <div style={styles.actionRow}>
             <button style={styles.refreshBtn} onClick={() => loadHistory(auth.currentUser?.uid || null)}>
               <span style={{ marginRight: 6 }}>↺</span> Refresh
             </button>
             {SHOW_RAW_HISTORY ? (
             <button style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#eef2ff', color: '#3730a3', cursor: 'pointer',
               fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6, marginRight: 10 }}
               onClick={() => fetchRawResponse()}
             >
               <span style={{ marginRight: 6 }}>🔎</span> Show raw response
             </button>
             ) : null }
             <button style={styles.clearBtn} onClick={clearHistory}>
               <span style={{ marginRight: 6 }}>🗑</span> Clear
             </button>
          </div>

          {error && <div style={{ color: "#d03535", marginBottom: 12 }}>{error}</div>}

          {SHOW_RAW_HISTORY && rawResponse && (
            <div style={{ width: '100%', textAlign: 'left', marginBottom: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Raw server response</div>
              <div style={{ maxHeight: 260, overflow: 'auto', background: '#f7f7ff', padding: 10, borderRadius: 8, border: '1px solid #e6e6ff' }}>
                <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0 }}>{JSON.stringify(rawResponse, null, 2)}</pre>
              </div>
            </div>
          )}

          {!history || history.length === 0 ? (
            <div style={styles.empty}>
              {labels.noPredictions}
              {error && /sign in/i.test(error) ? (
                <div style={{ marginTop: 12 }}>
                  <button onClick={() => navigate('/Login')} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#159d22', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>
                    Sign in to view saved history
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div style={{width: '100%', overflowX: 'auto'}}>
            <table style={styles.table}>
              <thead>
                <tr style={{ background: '#e7fae4' }}>
                  <th style={{...styles.th, borderTopLeftRadius: 10, borderBottomLeftRadius: 10}}>S.No</th>
                  <th style={styles.th}>Action</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Image</th>
                  <th style={styles.th}>Crop</th>
                  <th style={styles.th}>Disease</th>
                  <th style={styles.th}>Confidence</th>
                  <th style={{...styles.th, borderTopRightRadius: 10, borderBottomRightRadius: 10}}>Stage</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item, idx) => (
                  <tr key={idx} style={styles.tr}>
                      <td style={styles.td}>{history.length - idx}</td>
                      <td style={styles.td}>
                        <button
                          style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#159d22', color: '#fff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          onClick={() => {
                            const prediction = {
                              prediction: item.disease,
                              disease_name: item.disease,
                              score: Number(item.score),
                              confidence: Number(item.score) / 100.0,
                              details: item.metadata || { recommendation: item.medicine, treatment: item.how },
                              metadata: item.metadata || {}
                            };
                            navigate('/result', { state: { prediction, imgUrl: item.imgUrl ? [item.imgUrl] : [], crop: item.crop } });
                          }}
                        >
                          <span style={{ marginRight: 6 }}>👁</span> View
                        </button>
                      </td>
                    <td style={styles.td}>{new Date(item.date).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      {item.imgUrl ? (
                        <img 
                           src={item.imgUrl} 
                           alt="crop" 
                           style={styles.img} 
                           onError={(e) => {
                               e.target.style.display = 'none';
                               e.target.parentElement.innerText = 'No Img';
                           }}
                        />
                      ) : "-"}
                    </td>
                    <td style={styles.td}>{item.crop}</td>
                    <td style={{...styles.td, color: '#d32f2f', fontWeight: 700}}>{item.disease}</td>
                    <td style={styles.td}>
                        <span style={{background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: 20, fontWeight: 700, fontSize: '0.85rem'}}>
                            {item.displayScore || `${item.score}%`}
                        </span>
                    </td>
                    <td style={styles.td}>{item.stage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}

          {/* Debug panel removed in production UI */}

        </div>
      </div>
    </>
  );
}

export default PredictionHistory;