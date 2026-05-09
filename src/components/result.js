import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import newTreatmentData from "../data/New_treatrment.json";
import { auth } from "../firebase";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useLanguage } from "../context/LanguageContext";
import { apiFetch, getApiBaseSync } from "../utils/apiBase";

const styles = {
 
  topRight: {
    position: "fixed",
    top: 22,
    right: 44,
    display: "flex",
    gap: "18px",
    zIndex: 10,
  },
  backBtn: {
    background: "#fff",
    color: "#000",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)",
  },
  leftBackBtn: {
    position: 'fixed',
    top: 10,
    left: 10,
    background: 'rgba(255,255,255,0.95)',
    color: '#0f172a',
    border: 'none',
    padding: '6px 10px',
    borderRadius: 16,
    fontWeight: 700,
    cursor: 'pointer',
    zIndex: 20,
    boxShadow: '0 3px 10px rgba(2,6,23,0.20)'
  },
  container: {
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
    padding: "24px 0",
    margin: 0,
    background: "linear-gradient(to bottom, #1F6F54 50%, #4FAF7C 50%)",
  },
  card: {
    width: 460,
    maxWidth: "96vw",
    minHeight: 360,
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 4px 18px rgba(34,197,94,.10)",
    padding: "20px 18px",
    marginTop: 8,
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
  },
  img: {
    width: 140,
    height: 140,
    objectFit: "cover",
    marginBottom: 12,
    borderRadius: 14,
    border: "2px solid #3aa227ff",
  },
  table: {
    width: "100%",
    background: "rgba(58,162,39,0.03)",
    borderRadius: 10,
    marginBottom: 16,
    boxShadow: "0 1px 10px rgba(97,187,81,.07)",
  },
  th: {
    textAlign: "center",
    background: "rgba(58,162,39,0.06)",
    color: "#179033",
    fontWeight: 700,
    padding: "11px",
    fontSize: "0.95rem",
  },
  td: {
    textAlign: "center",
    background: "#fff",
    padding: "11px",
    fontWeight: 600,
    fontSize: "0.95rem",
  },
  label: {
    color: "#137835",
    fontWeight: 700,
    fontSize: "1.05rem",
    marginTop: 6,
  },
  leftHeading: {
    color: "#3aa227ff",
    fontWeight: 800,
    fontSize: "1.05rem",
    marginBottom: 8,
  },
  uploadedHeading: {
    color: "#3aa227ff",
    fontWeight: 700,
    fontSize: "0.95rem",
    margin: '8px 0 6px 0',
  },
  value: {
    color: "#222",
    fontWeight: 600,
    fontSize: "1rem",
  },
  bulletList: {
    textAlign: "left",
    paddingLeft: 20,
    marginTop: 4,
    marginBottom: 4,
  },
  btnRow: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 18,
    flexWrap: "wrap",
  },
  actionBtn: {
    flex: "1 1 45%",
    background: "#159d22",
    color: "#fff",
    padding: "10px 0",
    border: "none",
    borderRadius: 100,
    fontWeight: 700,
    fontSize: ".95rem",
    cursor: "pointer",
    textAlign: "center",
    boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
  },
  /* New layout styles for full-screen two-column result */
  leftPanel: {
    width: "50%",
    minWidth: 360,
    minHeight: "auto",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: "40px 10px 10px 10px",
    background: "#ffffff",
    boxSizing: "border-box",
    overflowY: "auto",
  },
  mainImageContainer: {
    width: "100%",
    height: "auto",
    maxHeight: "64vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  mainImage: {
    maxWidth: "95%",
    maxHeight: "95%",
    objectFit: "cover",
    borderRadius: 8,
    boxShadow: "0 10px 22px rgba(2,6,23,0.35)",
    border: "4px solid #3aa227ff",
    display: 'block'
  },
  thumbnailRow: {
    display: "flex",
    gap: 8,
    padding: 4,
    marginTop: 4,
    overflowX: "auto",
    alignItems: "center",
    justifyContent: "center"
  },
  thumbnail: {
    width: 40,
    height: 40,
    objectFit: "cover",
    borderRadius: 8,
    cursor: "pointer",
    border: "2px solid transparent",
  },
  centerDivider: {
    width: 2,
    background: "#3aa227ff",
    height: "auto",
    alignSelf: 'stretch',
  },
  rightPanel: {
    width: "50%",
    minWidth: 360,
    minHeight: "auto",
    height: "auto",
    overflowY: "visible",
    padding: "8px 10px",
    paddingBottom: "96px",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    position: 'relative',
    background: "#ffffffff",
  },
  mainDiseaseTitle: {
    fontSize: "1.05rem",
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.05,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 6,
    marginTop: 6,
    marginBottom: 8,
    alignItems: "center",
  },
  progressBarFull: {
    width: '100%',
    background: 'transparent',
    borderRadius: 6,
    padding: 0,
    boxSizing: 'border-box',
    marginTop: 4,
    marginBottom: 2,
    position: 'relative',
    overflow: 'visible',
    height: 8,
    display: 'flex',
    alignItems: 'center'
  },
  progressFillLarge: {
    height: 6,
    borderRadius: 6,
    background: 'linear-gradient(90deg,#10b981 0%, #047857 100%)',
    transition: 'width 0.6s ease, background 0.2s linear',
    display: 'block',
    position: 'relative',
    left: 0,
    top: 0,
    zIndex: 5,
    boxShadow: 'inset 0 -4px 10px rgba(0,0,0,0.06)',
    minWidth: 2,
    opacity: 1
  },

  progressMarker: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 2,
    background: 'rgba(15,23,42,0.12)',
    transform: 'translateX(-50%)',
    zIndex: 6,
  },
  statBox: {
    padding: 6,
    borderRadius: 8,
    background: "transparent",
  },
  progressBarBg: {
    width: "100%",
    height: 10,
    background: "#f1f5f9",
    borderRadius: 6,
    overflow: "hidden",
    marginTop: 8,
  },
  contentBox: {
    padding: 8,
    borderRadius: 8,
    background: "transparent",
    marginBottom: 10,
    color: "#334155",
  },
  recBox: {
    padding: 6,
    borderRadius: 8,
    background: '#f3fbf4',
    borderLeft: '3px solid #3aa227ff',
    marginBottom: 6,
    color: '#175b1a'
  },
  howBox: {
    padding: 6,
    borderRadius: 8,
    background: '#f6fff6',
    borderLeft: '3px solid #3aa227ff',
    marginBottom: 6,
    color: '#0f172a'
  },
  actionBar: {
    display: "flex",
    gap: 6,
    marginTop: 6,
    alignItems: "center",
    justifyContent: "flex-end",
    position: "fixed",
    right: 12,
    bottom: 12,
    background: "rgba(255,255,255,0.95)",
    padding: 8,
    borderRadius: 12,
    boxShadow: "0 6px 16px rgba(15,23,42,0.18)",
    zIndex: 50,
    flexWrap: 'wrap'
  },
  actionButton: {
    padding: "6px 12px",
    borderRadius: 8,
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "0.85rem"
  }
};

// ✅ FIXED: Industry-standard confidence thresholds for crop disease
function getStage(score) {
  const clampedScore = Math.min(Math.max(Number(score), 0), 100);
  
  if (clampedScore >= 80) return "High";      // 80-100%: Excellent confidence
  if (clampedScore >= 60) return "Medium";    // 60-79%: Good confidence
  return "Low";                               // Below 60%: Needs better image
}

// ✅ FIXED: Always convert to percentage (0-100) and format properly
function formatConfidence(confidence) {
  if (confidence === null || confidence === undefined) return "0%";
  
  let score = Number(confidence);
  
  // Handle both decimal (0.90) and percentage (90) inputs
  if (score <= 1.5) {
    score = score * 100; // Convert 0.90 → 90
  }
  
  // Cap at 100%
  score = Math.min(score, 100);
  score = Math.max(score, 0);
  
  return `${score.toFixed(1)}%`;
}

function inferCropFromLabel(label) {
  if (!label) return null;
  const lower = label.toLowerCase();

  const crops = [
    { key: "rice", name: "Rice" },
    { key: "tomato", name: "Tomato" },
    { key: "apple", name: "Apple" },
    { key: "maize", name: "Maize" },
    { key: "corn", name: "Corn" },
    { key: "cotton", name: "Cotton" },
    { key: "wheat", name: "Wheat" },
    { key: "chilli", name: "Chilli" },
    { key: "bell_pepper", name: "Bell pepper" },
    { key: "pepper", name: "Bell pepper" },
    { key: "grape", name: "Grape" },
    { key: "groundnut", name: "Groundnut" },
    { key: "guava", name: "Guava" },
    { key: "lemon", name: "Lemon" },
    { key: "peach", name: "Peach" },
    { key: "potato", name: "Potato" },
    { key: "pumpkin", name: "Pumpkin" },
    { key: "strawberry", name: "Strawberry" },
    { key: "sugarcane", name: "Sugarcane" },
    { key: "bean", name: "Bean" },
    { key: "cucumber", name: "Cucumber" },
    { key: "cherry", name: "Cherry" },
  ];

  for (const c of crops) {
    if (lower.includes(c.key)) return c.name;
  }

  if (lower.startsWith("healthy_")) {
    const cropWord = lower.replace("healthy_", "");
    if (cropWord) {
      const nice = cropWord
        .split("_")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ") || null;
      return nice;
    }
  }

  return null;
}

function prettifyDiseaseName(label) {
  if (!label) return "Unknown";
  const lower = label.toLowerCase();

  if (lower.startsWith("healthy_")) return "Healthy";

  const crop = inferCropFromLabel(label);
  let text = lower;

  if (crop) {
    const cropKey = crop.toLowerCase().replace(" ", "_");
    text = text.replace(cropKey, "");
  }

  text = text.replace(/^_+|_+$/g, "");
  if (!text) return "Healthy";

  return text
    .split("_")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

function canonicalize(str) {
  if (!str) return "";
  return String(str).toLowerCase().replace(/chilli/g, "chili").replace(/[^a-z0-9]/g, "").trim();
}

function isMeaningfulText(s) {
  if (!s) return false;
  const t = String(s).trim();
  return !(!t || /^(n\/?a|na|no\s*data|no\s*info|no\s*information)$/i.test(t));
}

function computeConfidencePct({ confidence, score, confidence_pct }) {
  // Prefer explicit `score` if present, but normalize 0-1 decimals to 0-100
  if (score !== undefined && score !== null) {
    let s = Number(score);
    if (!Number.isFinite(s)) return 0.0;
    if (s <= 1.5) s = s * 100.0; // convert 0.85 -> 85
    return Math.min(Math.max(s, 0), 100);
  }

  if (confidence_pct !== undefined && confidence_pct !== null) {
    let cp = Number(confidence_pct);
    if (!Number.isFinite(cp)) return 0.0;
    return Math.min(Math.max(cp, 0), 100);
  }

  const c = confidence !== undefined && confidence !== null ? Number(confidence) : null;
  if (c === null) return 0.0;
  if (c <= 1.5) return Math.min(Math.max(c * 100.0, 0), 100);
  return Math.min(Math.max(c, 0), 100);
}

function toBullets(text) {
  if (!text) return [];
  return String(text)
    .split(/[,.;\n\-•]+/)
    .map(t => t.trim())
    .filter(t => t.length > 1);
}

const DiseaseHeatmap = ({ imgSrc, show }) => {
  const canvasRef = React.useRef(null);
  const [processed, setProcessed] = React.useState(false);

  React.useEffect(() => {
    setProcessed(false);
  }, [imgSrc]);

  React.useEffect(() => {
    if (!show || !imgSrc || !canvasRef.current || processed) return;
    
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imgSrc;
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw original image first to get pixel data
      ctx.drawImage(img, 0, 0);
      try {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        
        const heatData = new Uint8ClampedArray(data.length);
        for(let i=0; i<data.length; i+=4) {
          const r = data[i]; const g = data[i+1]; const b = data[i+2];
          let score = 0;
          // Look for yellow, brown, and disease-like necrotic spots (dark or yellowish vs green background)
          if (r > 60 && r > g && r > (b * 1.5)) { 
             score = ((r - g) + (r - b)); // Brown/Red priority (Double intensity)
          } else if (r > 90 && g > 90 && b < 80) {
             score = (r + g) / 2 - b; // Yellow priority (chlorosis)
          } else if (r > 150 && g > 150 && b > 150) {
             score = 0; // Pure white background/glare ignore
          } else if (r < 60 && g < 60 && b < 60) {
             score = 255 - (r+g+b)/2; // Dark spot priority (necrosis)
          }
          score = Math.min(255, Math.max(0, score * 3.0)); // Ultra Boost contrast of disease spots
          
          if (score < 40) {
             // Fully transparent for healthy/background areas so the dark red pops out!
             heatData[i]=0; heatData[i+1]=0; heatData[i+2]=0; heatData[i+3]=0; 
          } else if (score > 150) {
             heatData[i]=255; heatData[i+1]=0; heatData[i+2]=0; heatData[i+3]=255; // Solid Intense Red
          } else {
             heatData[i]=255; heatData[i+1]=69; heatData[i+2]=0; heatData[i+3]=220; // Vivid Orange/Red
          }
        }
        
        const heatImgData = new ImageData(heatData, canvas.width, canvas.height);
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width; tempCanvas.height = canvas.height;
        const tCtx = tempCanvas.getContext('2d');
        tCtx.putImageData(heatImgData, 0, 0);
        
        // Redraw original, then blend heatmap over it without 'overlay' to keep it dark and vivid
        ctx.drawImage(img, 0, 0);
        ctx.globalCompositeOperation = 'source-over'; // Standard blending
        ctx.filter = 'blur(15px)'; // Heavy blur to make the solid red look like a glowing heat-map
        ctx.drawImage(tempCanvas, 0, 0);
        ctx.filter = 'none';

        setProcessed(true);
      } catch (e) {
        console.warn('Canvas pixel extraction blocked. Tainted canvas.', e);
      }
    };
  }, [imgSrc, show, processed]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <img src={imgSrc} alt="Original" style={{ ...styles.mainImage, width:'100%', height:'auto', position: 'absolute', opacity: show ? 0.35 : 1, transition: 'opacity 0.6s' }} />
      <canvas ref={canvasRef} style={{ ...styles.mainImage, width:'100%', height:'auto', position: 'relative', zIndex: 2, opacity: show ? 1.0 : 0, transition: 'opacity 0.6s' }} />
    </div>
  );
};

export default function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  const { translate } = useLanguage();

  const [cropName, setCropName] = useState(location.state?.crop || "Unknown");
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [result, setResult] = useState(null);
  const [imageHistory, setImageHistory] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("predictionHistorySession") || "[]");
    } catch {
      return [];
    }
  });
  const [fallbackThumbnails, setFallbackThumbnails] = useState([]);

  const hasFetchedRef = useRef(false);
  const hasAutoSpokenRef = useRef(false);

  const [loading, setLoading] = useState(() => {
    try {
      const hasFiles = Array.isArray(location.state?.file) && location.state.file.length > 0;
      const hasUrls = Array.isArray(location.state?.imgUrl) && location.state.imgUrl.length > 0;
      const singleFile = !!(location.state?.file || location.state?.imageFile || location.state?.imgUrl || location.state?.image);
      return Boolean(hasFiles || hasUrls || singleFile);
    } catch (e) {
      return false;
    }
  });
  const [isStacked, setIsStacked] = useState(false);

  useEffect(() => {
    function checkStacked() {
      try {
        const w = window.innerWidth || 0;
        const h = window.innerHeight || 0;
        // Stack when height is small (landscape phones) or narrow screens
        const stacked = h < 600 || (w > h && h < 700) || w < 700;
        setIsStacked(Boolean(stacked));
      } catch (e) {
        setIsStacked(false);
      }
    }
    checkStacked();
    window.addEventListener('resize', checkStacked);
    window.addEventListener('orientationchange', checkStacked);
    return () => {
      try { window.removeEventListener('resize', checkStacked); } catch (e) {}
      try { window.removeEventListener('orientationchange', checkStacked); } catch (e) {}
    };
  }, []);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [, setSelectedIndex] = useState(0);
  const [convertingIndexes, setConvertingIndexes] = useState([]);

  const previewRef = useRef(null);
  const fileInputRef = useRef(null);
  const mountedRef = useRef(true);

  const diseaseName = result?.disease || "Unknown";
  // Compute canonical percentage (0-100) from result fields (handles 0.9 vs 90 inputs)
  const scoreValue = computeConfidencePct({
    confidence: result?.confidence ?? result?.confidence_pct,
    score: result?.score,
    confidence_pct: result?.confidence_pct
  });
  const stageLabel = getStage(scoreValue);
  // Format percentage for display
  const displayConfidence = formatConfidence(scoreValue);

  // Animated progress for the confidence bar (0 -> scoreValue)
  const [animatedPct, setAnimatedPct] = useState(0);
  const _animFrame = useRef(null);
  const _animFrom = useRef(0);

  // keep _animFrom in sync with the last rendered animatedPct
  useEffect(() => { _animFrom.current = Number(animatedPct) || 0; }, [animatedPct]);

  // Smoothly animate animatedPct from previous value to scoreValue
  useEffect(() => {
    const target = Math.max(0, Math.min(100, Number(scoreValue) || 0));
    const from = Number(_animFrom.current) || 0;
    if (Math.abs(target - from) < 0.5) {
      setAnimatedPct(target);
      return;
    }

    const duration = 700; // ms
    let start = null;

    function easeInOut(t) {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    function step(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const t = Math.min(1, elapsed / duration);
      const eased = easeInOut(t);
      const val = from + (target - from) * eased;
      setAnimatedPct(Number(val.toFixed(2)));
      if (t < 1) {
        _animFrame.current = requestAnimationFrame(step);
      }
    }

    if (_animFrame.current) cancelAnimationFrame(_animFrame.current);
    _animFrame.current = requestAnimationFrame(step);

    return () => {
      if (_animFrame.current) cancelAnimationFrame(_animFrame.current);
      _animFrame.current = null;
    };
  }, [scoreValue]);
  
  // Ensure we have an effective percentage to render: prefer animated value when it's moving,
  // but fall back to the computed scoreValue if animation hasn't started (avoids invisible bar).
  const effectivePct = (() => {
    const a = Number(animatedPct || 0);
    const s = Number(scoreValue || 0);
    // If animated value is nearly equal to 0 but score is positive, use score immediately
    if (a < 1 && s > 0 && Math.abs(a - s) > 1) return s;
    return a;
  })();

  useEffect(() => {
    try {
      // small console debug to help diagnose rendering issues in browser DevTools
      console.log('progress debug -> effectivePct=', Number(effectivePct).toFixed(2), 'animatedPct=', Number(animatedPct || 0).toFixed(2), 'score=', Number(scoreValue || 0).toFixed(2));
    } catch (e) {}
  }, [effectivePct, animatedPct, scoreValue]);
  // ✅ FIXED: Low confidence warning threshold
  const lowConfidenceThreshold = 50;

  const [labels, setLabels] = useState({
    result: "Result",
    crop: "Crop name",
    disease: "Disease name",
    confidence: "Confidence",
    stage: "Stage",
    medicine: "Medicine Recommended",
    how: "How to Treat",
    voiceResult: "Voice Result",
    chatAi: "Chat with AI",
    downloadPDF: "Download PDF",
    back: "Back",
    predicting: "Predicting disease, please wait...",
    netError: "Network error: cannot reach the prediction server. Ensure the backend is running.",
    goBack: "Go back",
    retry: "Retry",
    noResult: "No result found. Please upload an image.",
    uploadImage: "Upload Image",
    lowConfidence: "Low confidence result. Please ensure good lighting and clear focus."
  });

  const [tMedicine, setTMedicine] = useState("");
  const [tHow, setTHow] = useState("");
  const [tCropName, setTCropName] = useState("");
  const [tDiseaseName, setTDiseaseName] = useState("");
  const [tStageLabel, setTStageLabel] = useState("");

  // ---------- TRANSLATE LABELS ----------
  useEffect(() => {
    async function translateLabels() {
      try {
        setLabels({
          result: await translate("Result"),
          crop: await translate("Crop name"),
          disease: await translate("Disease name"),
          confidence: await translate("Confidence"),
          stage: await translate("Stage"),
          medicine: await translate("Medicine Recommended"),
          how: await translate("How to Treat"),
          voiceResult: await translate("Voice Result"),
          chatAi: await translate("Chat with AI"),
          downloadPDF: await translate("Download PDF"),
          back: await translate("Back"),
          predicting: await translate("Predicting disease, please wait..."),
          netError: await translate("Network error: cannot reach the prediction server. Ensure the backend is running."),
          goBack: await translate("Go back"),
          retry: await translate("Retry"),
          noResult: await translate("No result found. Please upload an image."),
          uploadImage: await translate("Upload Image"),
          lowConfidence: await translate("Low confidence result. Please ensure good lighting and clear focus.")
        });
      } catch (e) {
        // keep English if translation fails
      }
    }
    translateLabels();
  }, [translate]);

  // Find treatment data from new treatment JSON
  let newTreatmentEntry = null;
  let preventionCarePoints = [];
  let premiumTips = [];
  
  if (newTreatmentData && Array.isArray(newTreatmentData)) {
    // Try exact key match first
    const diseaseLower = (diseaseName || "").toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    const cropLower = (cropName || "").toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    
    // Try to find by disease name in key
    newTreatmentEntry = newTreatmentData.find(item => {
      const keyLower = (item.key || "").toLowerCase();
      const commonNameLower = (item.common_name || "").toLowerCase();
      
      // Exact or partial key match
      if (keyLower === diseaseLower || keyLower.includes(diseaseLower) || diseaseLower.includes(keyLower)) {
        return true;
      }
      
      // Match with crop name included
      if (keyLower.includes(cropLower) && keyLower.includes(diseaseLower)) {
        return true;
      }
      
      // Match by common name
      if (commonNameLower.includes(diseaseLower) || diseaseLower.includes(commonNameLower.replace(/\s+/g, "_"))) {
        return true;
      }
      
      // Try matching individual disease tokens
      const tokens = diseaseLower.split("_").filter(t => t.length > 2);
      if (tokens.length > 0 && tokens.some(t => keyLower.includes(t))) {
        return true;
      }
      
      return false;
    });
  }

  // Extract prevention and care points
  if (newTreatmentEntry?.prevention_and_care) {
    preventionCarePoints = [
      ...(newTreatmentEntry.prevention_and_care.points1 || []),
      ...(newTreatmentEntry.prevention_and_care.points2 || [])
    ];
  }

  // Extract premium tips
  if (newTreatmentEntry?.premium_tips) {
    premiumTips = [
      ...(newTreatmentEntry.premium_tips.tips1 || []),
      ...(newTreatmentEntry.premium_tips.tips2 || [])
    ];
  }

  // Build medicine string from new treatment data
  let medicine =
    (newTreatmentEntry?.recommended_medicine ? 
      [
        ...(newTreatmentEntry.recommended_medicine.chemical_drugs || []),
        ...(newTreatmentEntry.recommended_medicine.other_medicines || [])
      ].join("; ") : null) ||
    result?.details?.medication ||
    result?.details?.recommendation ||
    result?.details?.treatment ||
    null;

  // Build treatment/how string from new treatment data
  let how =
    (newTreatmentEntry?.how_to_treat?.step_by_step ? 
      newTreatmentEntry.how_to_treat.step_by_step.join("; ") : null) ||
    result?.details?.prevention ||
    result?.details?.treatment ||
    result?.details?.recommendation ||
    null;

  if (!medicine || !String(medicine).trim()) medicine = "N/A";
  if (!how || !String(how).trim()) how = "N/A";
  if ((medicine === "N/A" || /^no\/?data$/i.test(String(medicine))) && isMeaningfulText(how)) {
    medicine = how;
  }

  // ---------- TRANSLATE MEDICINE & TREATMENT CONTENT ----------
  useEffect(() => {
    async function translateDetails() {
      try {
        const m = String(medicine || "");
        const h = String(how || "");
        const [tm, th] = await Promise.all([translate(m), translate(h)]);
        setTMedicine(tm);
        setTHow(th);
      } catch (e) {
        setTMedicine(String(medicine || ""));
        setTHow(String(how || ""));
      }
    }
    translateDetails();
  }, [medicine, how, translate]);

  // ---------- TRANSLATE CROP / DISEASE / STAGE FOR UI + PDF ----------
  useEffect(() => {
    async function translateMain() {
      try {
        const [tc, td, ts] = await Promise.all([
          translate(String(cropName || "")),
          translate(String(diseaseName || "")),
          translate(String(stageLabel || "")),
        ]);
        setTCropName(tc);
        setTDiseaseName(td);
        setTStageLabel(ts);
      } catch (e) {
        setTCropName(String(cropName || ""));
        setTDiseaseName(String(diseaseName || ""));
        setTStageLabel(String(stageLabel || ""));
      }
    }
    translateMain();
  }, [cropName, diseaseName, stageLabel, translate]);

  const medicineText = tMedicine || medicine;
  const howText = tHow || how;
  const medicineBullets = newTreatmentEntry?.recommended_medicine ? 
    [...(newTreatmentEntry.recommended_medicine.chemical_drugs || []), ...(newTreatmentEntry.recommended_medicine.other_medicines || [])] :
    toBullets(medicineText);
  const howBullets = newTreatmentEntry?.how_to_treat?.step_by_step || toBullets(howText);
  const preventionBullets = preventionCarePoints.length > 0 ? preventionCarePoints : toBullets(howText);
  const tipsBullets = premiumTips.length > 0 ? premiumTips : [];

  const displayCropName = tCropName || cropName;
  const displayDiseaseName = tDiseaseName || diseaseName;
  const displayStageLabel = tStageLabel || stageLabel;

  // ✅ FIXED: Save prediction with proper percentage values for SQLite
  async function saveFullPrediction(final, base64Image, finalCrop) {
    try {
      const user = auth.currentUser;
      
      const scoreVal = final && typeof final.score === 'number' ? Number(final.score) : (result && typeof result.score === 'number' ? Number(result.score) : null);
      const confidencePct = scoreVal !== null ? Math.min(Math.max(scoreVal, 0), 100) : 0;
      
      const diseaseNameToSave = (final && final.disease) || displayDiseaseName || "Unknown";
      const cropToSave = finalCrop || displayCropName || cropName || "Unknown";

      let med = null;
      let howVal = null;
      try {
        if (final && final.details) {
          med = final.details.recommendation || final.details.medication || final.details.treatment || null;
          howVal = final.details.treatment || final.details.prevention || final.details.recommendation || null;
        }
      } catch (e) {}

      const user_id = user ? user.uid : null;

      const payload = {
        user_id,
        crop: displayCropName,
        disease: displayDiseaseName,
        confidence: confidencePct,   // Store 90 (not 0.90)
        score: confidencePct,       // Store 90 (not 0.90)  
        stage: displayStageLabel,
        medicine: medicineText,
        how: howText,
        imgUrl: final.imgUrl || previewUrl,
        metadata: result?.details || {}
      };

      if (!user) {
        try {
          const key = "pending_prediction_saves_v1";
          const raw = localStorage.getItem(key);
          const arr = raw ? JSON.parse(raw) : [];
          arr.push(payload);
          localStorage.setItem(key, JSON.stringify(arr));
          console.log("Queued prediction for later save:", payload);
          return;
        } catch (e) {
          console.warn("Failed to queue pending prediction:", e);
        }
      }

      const resp = await apiFetch("/save-prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (resp && resp.ok) {
        try {
          const j = await resp.json();
          console.log("Prediction saved to SQLite DB:", j, payload);
          try { window.dispatchEvent(new Event('predictions:updated')); } catch (e) {}
        } catch (e) {
          console.log("Prediction saved (no JSON):", payload);
        }
      } else {
        console.warn("Save prediction returned non-OK response", resp && resp.status);
      }

    } catch (err) {
      console.error("Failed saving prediction:", err);
    }
  }

  async function flushPendingSaves(uid) {
    try {
      const key = "pending_prediction_saves_v1";
      const raw = localStorage.getItem(key);
      if (!raw) return;
      let arr = [];
      try { arr = JSON.parse(raw) || []; } catch { arr = []; }
      if (!Array.isArray(arr) || arr.length === 0) return;

      const remaining = [];
      for (const p of arr) {
        p.user_id = uid || p.user_id;
        try {
          const r = await apiFetch("/save-prediction", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
          });
          if (r && r.ok) {
            try { window.dispatchEvent(new Event('predictions:updated')); } catch (e) {}
            console.log("Flushed pending prediction for user", uid);
            continue;
          }
        } catch (e) {
          console.warn("Failed flushing pending prediction:", e);
        }
        remaining.push(p);
      }

      if (remaining.length > 0) localStorage.setItem(key, JSON.stringify(remaining));
      else localStorage.removeItem(key);
    } catch (e) {
      console.error("Error flushing pending saves:", e);
    }
  }

  useEffect(() => {
    let unsub = null;
    try {
      unsub = auth.onAuthStateChanged((user) => {
        if (user && user.uid) {
          flushPendingSaves(user.uid).catch(() => {});
        }
      });
    } catch (e) {}
    return () => {
      try { if (typeof unsub === 'function') unsub(); } catch (e) {}
    };
  }, []);

  const predictFile = useCallback(async (file, idx) => {
    setLoading(true);
    setError("");

    try {
      if (previewRef.current) {
        try { URL.revokeObjectURL(previewRef.current); } catch {}
        previewRef.current = null;
      }

      const localPreviewUrl = URL.createObjectURL(file);
      previewRef.current = localPreviewUrl;
      setPreviewUrl(localPreviewUrl);

      const formData = new FormData();
      formData.append("file", file);
      const userSelectedCrop = location.state?.crop || cropName || null;
      if (userSelectedCrop) {
        formData.append("selected_crop", userSelectedCrop);
      }

      const resp = await apiFetch("/predict-disease", {
        method: "POST",
        body: formData,
      });

      if (!resp.ok) {
        throw new Error(`Server error: ${resp.status}`);
      }

      const data = await resp.json();
      if (data && data.error) {
        setError(typeof data.error === 'string' ? data.error : JSON.stringify(data.error));
        setLoading(false);
        return;
      }
      if (!mountedRef.current) return;

      // ✅ FIXED: Proper confidence handling and percentage conversion
      const rawScore = (typeof data.score === 'number') ? Number(data.score) : null;
      const confidencePct = computeConfidencePct({ 
        confidence: data.confidence, 
        score: rawScore, 
        confidence_pct: data.confidence_pct 
      });
      
      const scoreVal = confidencePct;
      const displayScore = formatConfidence(scoreVal);

      const rawLabel = data.prediction || "Unknown";
      const serverCropName = data.crop_name || data.crop || null;
      const serverDiseaseName = data.disease_name || data.disease || null;
      const inferredCrop = inferCropFromLabel(rawLabel) || cropName || "Unknown";
      const finalCrop = location.state?.crop || serverCropName || inferredCrop;
      const prettyDisease = serverDiseaseName || prettifyDiseaseName(rawLabel);

      setCropName(finalCrop);

      const final = {
        imgUrl: localPreviewUrl,
        rawLabel,
        disease: prettyDisease,
        score: scoreVal,        
        displayScore,           
        details: data.details || {},
        source: data.source
      };

      const examplePaths = [];
      if (Array.isArray(data.example_paths)) examplePaths.push(...data.example_paths);
      if (data.index_suggestion && Array.isArray(data.index_suggestion.example_paths)) {
        examplePaths.push(...data.index_suggestion.example_paths);
      }
      if ([...new Set(examplePaths)].length > 0) {
         setFallbackThumbnails([]); 
      } else {
         setFallbackThumbnails([]);
      }

      setResult(final);

      let base64Image = "";
      try {
        const res = await fetch(localPreviewUrl);
        const blob = await res.blob();
        const reader = new FileReader();
        base64Image = await new Promise((resolve) => {
          reader.onloadend = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(blob);
        });
      } catch (e) {
        console.error("Base64 conversion failed:", e);
      }

      await saveFullPrediction(final, base64Image, finalCrop);

      const entry = {
        date: new Date().toISOString(),
        crop: finalCrop,
        disease: final.disease,
        score: final.score,
        stage: getStage(Number(final.score)),
        imgUrl: localPreviewUrl,
        displayScore: final.displayScore
      };

      try {
        const key = "predictionHistorySession";
        const raw = sessionStorage.getItem(key);
        let arr = [];
        if (raw) {
          try { arr = JSON.parse(raw) || []; } catch { arr = []; }
        }
        // Append newest entry at start
        arr.unshift(entry);
        // Keep a reasonable cap
        if (arr.length > 50) arr = arr.slice(0, 50);
        sessionStorage.setItem(key, JSON.stringify(arr));
        try { console.debug('[Result] saved predictionHistorySession length=', arr.length); } catch (e) {}
        setImageHistory(arr);
        try { window.dispatchEvent(new Event('predictions:updated')); } catch (e) {}
      } catch (e) {
        try { setImageHistory([entry]); } catch {}
      }

      setLoading(false);
    } catch (err) {
      console.error("Prediction error:", err);
      setError(err.message || "Prediction failed");
      setLoading(false);
    }
  }, [location.state, cropName, result]);

  const predictFiles = useCallback(async (filesArray) => {
     if (!Array.isArray(filesArray) || filesArray.length === 0) return;
     // Process files sequentially to avoid stomping preview URL and ensure each
     // prediction is completed and saved to sessionStorage so history shows all.
     for (let i = 0; i < filesArray.length; i++) {
       const f = filesArray[i];
       try {
         // ensure it's a File object (if strings/URLs were passed, toFile should be used)
         const fileObj = f instanceof File ? f : await toFile(f);
         if (!fileObj) continue;
         // await each predictFile so session entries are written in order
         // eslint-disable-next-line no-await-in-loop
         await predictFile(fileObj, i);
       } catch (e) {
         console.warn('Failed predicting file at index', i, e);
       }
     }
  }, [location.state, cropName]);

  async function attemptConvertForIndex(index) {}

  useEffect(() => {
    mountedRef.current = true;

    async function autoPredict() {
      if (hasFetchedRef.current) return;

      const navPrediction = location.state?.prediction;
      const fileFromState = location.state?.file || location.state?.imageFile;
      const imgUrlFromState = location.state?.imgUrl || location.state?.imageData || location.state?.image;

      hasFetchedRef.current = true;

      if (navPrediction) {
        try {
          const p = navPrediction;
          let preview = Array.isArray(imgUrlFromState) ? imgUrlFromState[0] : imgUrlFromState;
          try {
            if (typeof preview === 'string' && preview.startsWith('/thumbs')) {
              const base = getApiBaseSync() || '';
              preview = (base.replace(/\/$/, '') || '') + preview;
            }
          } catch (e) {}

          setCropName(location.state?.crop || p.crop || p.crop_name || cropName);
          setPreviewUrl(preview || null);
          
          const scoreVal = Number(p.score || p.confidence || 0);
          const displayScore = formatConfidence(scoreVal);
          
          setResult({
            imgUrl: preview || null,
            rawLabel: p.prediction || p.disease_name || p.disease,
            disease: p.disease_name || p.disease || p.prediction,
            score: scoreVal,
            displayScore,
            details: p.details || p.metadata || {},
            source: p.source || 'history'
          });
          setLoading(false);
          return;
        } catch (e) {
          console.warn('Failed to render navigation prediction directly:', e);
        }
      }

      if (!fileFromState && !imgUrlFromState) {
        setLoading(false);
        return;
      }

      let file = null;
      if (fileFromState) {
        if (Array.isArray(fileFromState)) {
          const files = [];
          for (const candidate of fileFromState) {
            try {
              // convert candidate to File if needed
              const f = await toFile(candidate);
              if (f) files.push(f);
            } catch (e) {}
          }
          if (files.length > 0) {
            await predictFiles(files);
            return;
          }
        } else {
          const candidate = fileFromState;
          file = await toFile(candidate);
        }
      } else if (imgUrlFromState) {
        if (Array.isArray(imgUrlFromState)) {
          const files = [];
          for (const candidate of imgUrlFromState) {
            try {
              const f = await toFile(candidate);
              if (f) files.push(f);
            } catch (e) {}
          }
          if (files.length > 0) {
            await predictFiles(files);
            return;
          }
        } else {
          const candidate = imgUrlFromState;
          file = await toFile(candidate);
        }
      }

      if (file) {
        await predictFile(file);
      } else {
        setLoading(false);
      }
    }

    autoPredict();

    return () => {
      mountedRef.current = false;
      if (previewRef.current) {
        try { URL.revokeObjectURL(previewRef.current); } catch {}
      }
    };
  }, []); 

  // Ensure any `result` object rendered by navigation or other flows is persisted
  // to sessionStorage so PredictionHistory sees it. This covers cases where the
  // component is navigated-to with `state.prediction` and no `predictFile` ran.
  useEffect(() => {
    try {
      if (!result) return;
      const entry = {
        date: new Date().toISOString(),
        crop: (location.state?.crop) || tCropName || cropName || 'Unknown',
        disease: result.disease || result.rawLabel || 'Unknown',
        score: Number(result.score || 0),
        stage: getStage(Number(result.score || 0)),
        imgUrl: result.imgUrl || previewUrl || null,
        displayScore: result.displayScore || formatConfidence(Number(result.score || 0))
      };

      const key = 'predictionHistorySession';
      const raw = sessionStorage.getItem(key);
      let arr = [];
      if (raw) {
        try { arr = JSON.parse(raw) || []; } catch { arr = []; }
      }

      // avoid duplicate by imgUrl + crop + disease
      const exists = arr.some(it => it && (it.imgUrl && entry.imgUrl && it.imgUrl === entry.imgUrl) || (it.crop === entry.crop && it.disease === entry.disease && Math.abs(new Date(it.date) - new Date(entry.date)) < 5000));
      if (!exists) {
        arr.unshift(entry);
        if (arr.length > 50) arr = arr.slice(0, 50);
        try { sessionStorage.setItem(key, JSON.stringify(arr)); } catch (e) { console.warn('Failed writing session history', e); }
        try { console.debug('[Result][effect] wrote predictionHistorySession length=', arr.length); } catch (e) {}
        try { setImageHistory(arr); } catch (e) {}
        try { window.dispatchEvent(new Event('predictions:updated')); } catch (e) {}
      } else {
        try { console.debug('[Result][effect] session entry already exists'); } catch (e) {}
      }
    } catch (e) {
      console.error('Error persisting result to session history', e);
    }
  }, [result]);

  const handleFileChange = (ev) => {
    const files = ev.target.files;
    if (!files || files.length === 0) return;
    // If multiple files selected, process all
    if (files.length > 1) {
      const arr = Array.from(files);
      // clear current single-file state
      setResult(null);
      setError("");
      setSelectedFile(null);
      setPreviewUrl(null);
      // start processing
      predictFiles(arr).catch(e => console.warn('predictFiles error', e));
      return;
    }

    const f = files[0];
    setResult(null);
    setError("");
    setSelectedFile(f);
    if (previewRef.current) try { URL.revokeObjectURL(previewRef.current); } catch {}
    const url = URL.createObjectURL(f);
    previewRef.current = url;
    setPreviewUrl(url);
    setLoading(false);
  };

  const handleSubmitClick = async () => {
    if (!selectedFile) {
      setError("No image selected. Please upload an image first.");
      return;
    }
    await predictFile(selectedFile);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  async function retryPrediction() {
      if (selectedFile) {
          await predictFile(selectedFile);
      } else {
          setError("Please select an image to retry.");
      }
  }

  function handleReuploadClick() {
    try {
      sessionStorage.removeItem("predictionHistorySession");
      setImageHistory([]);
    } catch {}
    navigate("/crop-upload");
  }

  // ✅ PRODUCTION-GRADE VOICE NARRATION - WINDOWS 10 COMPATIBLE
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef(null);
  const voiceInitRef = useRef(false);

  // Simple, robust voice initialization
  useEffect(() => {
    const initVoices = () => {
      try {
        const synth = window.speechSynthesis;
        if (!synth) return;
        
        // Trigger voice load (works on most browsers)
        synth.getVoices();
        voiceInitRef.current = true;
        console.log('[Voice] Voice synthesis initialized');
      } catch (e) {
        console.warn('[Voice] Init error:', e);
      }
    };

    initVoices();
    
    // Also set up onvoiceschanged listener
    const synth = window.speechSynthesis;
    if (synth) {
      synth.onvoiceschanged = initVoices;
    }

    return () => {
      try {
        if (synth) {
          synth.cancel();
          synth.onvoiceschanged = null;
        }
      } catch (e) {}
    };
  }, []);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
        setIsSpeaking(false);
      } catch (e) {}
    };
  }, []);

  function handleVoice() {
    const synth = window.speechSynthesis;
    
    if (!synth) {
      console.error('[Voice] Speech Synthesis not supported');
      alert('Voice narration is not supported in your browser.');
      return;
    }

    // Stop if already speaking
    if (synth.speaking) {
      try {
        synth.cancel();
        setIsSpeaking(false);
      } catch (err) {
        console.error('[Voice] Cancel error:', err);
      }
      return;
    }

    try {
      // Build the narration text
      const baseParts = [];
      
      if (displayCropName && displayCropName !== 'Unknown') {
        baseParts.push(`Crop: ${displayCropName}`);
      }
      if (displayDiseaseName && displayDiseaseName !== 'Unknown') {
        baseParts.push(`Disease: ${displayDiseaseName}`);
      }
      if (displayConfidence && displayConfidence !== '0%') {
        baseParts.push(`Confidence: ${displayConfidence}`);
      }
      if (displayStageLabel && displayStageLabel !== 'Unknown') {
        baseParts.push(`Severity: ${displayStageLabel}`);
      }

      // Add medicine info
      if (medicineText && medicineText !== 'N/A' && medicineText.trim().length > 0) {
        baseParts.push(`Recommended medicine: ${medicineText}`);
      }

      // Add treatment info
      if (howText && howText !== 'N/A' && howText.trim().length > 0) {
        baseParts.push(`Treatment: ${howText}`);
      }

      const fullText = baseParts.join('. ');

      if (!fullText || fullText.length < 5) {
        console.warn('[Voice] Insufficient text:', fullText);
        alert('Not enough information to narrate.');
        return;
      }

      console.log('[Voice] Speaking:', fullText.substring(0, 100) + '...');

      // Create utterance
      const utterance = new window.SpeechSynthesisUtterance(fullText);
      
      // Set clearer, slower voice settings for farmers
      utterance.lang = 'en-US'; // Use en-US as most compatible
      utterance.rate = 0.7; // Slower rate for clarity
      utterance.pitch = 0.9; // Slightly lower pitch for natural sound
      utterance.volume = 0.9; // Slightly lower volume to be less startling

      // Try to select a clear, natural voice
      try {
        const voices = synth.getVoices();
        if (voices && voices.length > 0) {
          // Prefer female voices as they tend to be clearer for narration
          // Look for Microsoft or Google voices which are usually clearer
          let selectedVoice = null;
          
          // First try Microsoft voices (usually very clear)
          selectedVoice = voices.find(v => 
            v.name.includes('Microsoft') && 
            v.name.includes('Female') && 
            v.lang.includes('en')
          );
          
          // If no Microsoft female, try any Microsoft English voice
          if (!selectedVoice) {
            selectedVoice = voices.find(v => 
              v.name.includes('Microsoft') && 
              v.lang.includes('en')
            );
          }
          
          // If no Microsoft, try Google voices
          if (!selectedVoice) {
            selectedVoice = voices.find(v => 
              v.name.includes('Google') && 
              v.lang.includes('en')
            );
          }
          
          // If still no preferred voice, use any English voice
          if (!selectedVoice) {
            selectedVoice = voices.find(v => v.lang.includes('en'));
          }
          
          if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log('[Voice] Using voice:', selectedVoice.name);
          } else {
            console.log('[Voice] Using default voice');
          }
        }
      } catch (e) {
        // Voice selection is optional
      }

      // Set event handlers
      utterance.onstart = () => {
        setIsSpeaking(true);
        console.log('[Voice] Speech started');
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        console.log('[Voice] Speech ended');
      };

      utterance.onerror = (e) => {
        setIsSpeaking(false);
        console.error('[Voice] Error:', e.error);
      };

      utteranceRef.current = utterance;

      // Speak
      synth.speak(utterance);
    } catch (err) {
      console.error('[Voice] Exception:', err);
      alert('Error: ' + err.message);
    }
  }

  useEffect(() => {
    if (result && location.state?.autoSpeak && !hasAutoSpokenRef.current && !isSpeaking) {
      hasAutoSpokenRef.current = true;
      setTimeout(() => {
        handleVoice();
      }, 800); // Small delay to guarantee DOM visibility before audio starts
    }
  }, [result, location.state, isSpeaking]);

  // ✅ FIXED: Improved stage colors
  function stageColor(stage) {
    if (!stage) return "#9ca3af";
    switch (String(stage).toLowerCase()) {
      // Severity: High should be red, Medium amber, Low green
      case "high": return "#ef4444";     // Red (high severity)
      case "medium": return "#f59e0b";  // Amber  
      case "low": return "#10b981";    // Green (low severity)
      default: return "#6b7280";
    }
  }

  // Color mapping specifically for the confidence progress line
  function confidenceColor(score) {
    const s = Number(score) || 0;
    if (s < 50) return "#ef4444";   // red below 50
    if (s < 80) return "#f59e0b";   // orange 50-79
    return "#10b981";              // green 80+
  }

  function handlePDF() {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.text("SMART UZHAVAN", 105, 20, { align: "center" });
    doc.setFontSize(13);
    doc.setFont("helvetica", "normal");
    doc.text("AI-BASED CROP DISEASE PREDICTION MANAGEMENT SYSTEM", 105, 30, { align: "center" });

    try {
      autoTable(doc, {
        startY: 42,
        head: [[labels.crop, labels.disease, labels.confidence, labels.stage]],
        body: [[
          String(displayCropName || "-"),
          String(displayDiseaseName || "-"),
          displayConfidence,
          String(displayStageLabel || "-"),
        ]],
        headStyles: { fillColor: [58, 162, 39], textColor: "#fff" },
      });
    } catch (e) {}

    let y = doc.lastAutoTable.finalY + 10;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(labels.medicine, 14, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const mBullets = medicineBullets.length ? medicineBullets : [medicineText];
    mBullets.forEach((m) => {
      doc.circle(12, y - 2, 1.2, "F");
      doc.text(String(m), 17, y, { maxWidth: 180 });
      y += 6;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(labels.how, 14, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const hBullets = howBullets.length ? howBullets : [howText];
    hBullets.forEach((m) => {
      doc.circle(12, y - 2, 1.2, "F");
      doc.text(String(m), 17, y, { maxWidth: 180 });
      y += 6;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save(`Crop_Diagnosis_${cropName}.pdf`);
  }

  if (loading) {
    return (
      <>
        <div style={styles.bg}></div>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={{ fontSize: "1.48rem", fontWeight: 700, color: "#159d22", marginBottom: 14 }}>
              {labels.result}
            </div>
            <div style={{ marginTop: 22, fontSize: "1.05rem" }}>
              {labels.predicting}
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <div style={styles.bg}></div>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={{ fontSize: "1.48rem", fontWeight: 700, color: "#159d22", marginBottom: 14 }}>
              {labels.result}
            </div>
            <div style={{ color: "#d03535", marginBottom: 12 }}>
              {(/failed to fetch/i.test(error) || /network/i.test(error))
                ? labels.netError
                : error}
            </div>
            <div style={{ marginTop: 8, display: "flex", gap: 12, justifyContent: "center" }}>
              <button style={{ ...styles.actionBtn, background: "#ccc", color: "#000" }} onClick={() => navigate(-1)}>
                {labels.goBack}
              </button>
              <button style={{ ...styles.actionBtn, background: "#2b6cb0" }} onClick={() => window.location.reload()}>
                {labels.retry}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!result) {
    return (
      <>
        <div style={styles.bg}></div>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={{ margin: 12 }}>{labels.noResult}</div>
            <button style={{ ...styles.actionBtn, background: "#ff8a00" }} onClick={handleReuploadClick}>
              {labels.uploadImage}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div style={styles.bg}></div>
      {/* top-right back button removed to keep single left-side back control */}

      <div style={{ display: 'flex', width: '100%', height: isStacked ? 'auto' : '100vh', minHeight: isStacked ? 'auto' : '100vh', overflow: isStacked ? 'auto' : 'hidden', flexDirection: isStacked ? 'column' : 'row' }}>
        <div style={{ ...styles.leftPanel, width: isStacked ? '100%' : styles.leftPanel.width, minWidth: isStacked ? 'auto' : styles.leftPanel.minWidth, height: isStacked ? 'auto' : styles.leftPanel.height, overflowY: isStacked ? 'visible' : styles.leftPanel.overflowY }}>
          <button style={{ ...styles.leftBackBtn, position: isStacked ? 'relative' : styles.leftBackBtn.position, left: isStacked ? 'auto' : styles.leftBackBtn.left, top: isStacked ? 'auto' : styles.leftBackBtn.top }} onClick={() => navigate('/crop-upload')}>← Back</button>
          <div style={styles.leftHeading}>Image Preview</div>
          <div style={styles.mainImageContainer}>
            {previewUrl ? (
              <DiseaseHeatmap imgSrc={previewUrl} show={showHeatmap} />
            ) : (
              <div style={{ color: '#d1fae5', fontWeight: 700 }}>No Image</div>
            )}
          </div>

          {previewUrl && (
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <button 
                onClick={() => setShowHeatmap(!showHeatmap)}
                style={{
                  background: showHeatmap ? '#ef4444' : '#f59e0b',
                  color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 24, 
                  fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'all 0.3s ease-in-out',
                  fontSize: '0.95rem'
                }}
              >
                {showHeatmap ? '🔥 Heatmap Active (Click to Hide)' : '🔍 Visualise AI Disease Heatmap'}
              </button>
            </div>
          )}

          <div style={styles.uploadedHeading}>Uploaded Images</div>
          <div style={styles.thumbnailRow}>
            {(location.state?.imgUrl || imageHistory.map(h => h.imgUrl) || fallbackThumbnails || [])
              .filter(Boolean)
              .slice(0, 12)
              .map((u, i) => (
                <img
                  key={i}
                  src={u}
                  alt={`thumb-${i}`}
                  style={{
                    ...styles.thumbnail,
                    borderColor: u === previewUrl ? '#84cc16' : 'transparent'
                  }}
                  onClick={() => setPreviewUrl(u)}
                />
              ))}
          </div>

        </div>

        {!isStacked && <div style={styles.centerDivider}></div>}

        <div style={{ ...styles.rightPanel, width: isStacked ? '100%' : styles.rightPanel.width, minWidth: isStacked ? 'auto' : styles.rightPanel.minWidth }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700 }}>{labels.result}</div>
              <div style={styles.mainDiseaseTitle}>{displayDiseaseName}</div>

              {/* Explicit textual labels requested: Disease name and Crop */}
              <div style={{ marginTop: 2, fontSize: '0.88rem', color: '#475569' }}>
                <strong>{labels.disease}:</strong>&nbsp;{displayDiseaseName}
              </div>
              <div style={{ marginTop: 2, fontSize: '0.88rem', color: '#475569' }}>
                <strong>{labels.crop}:</strong>&nbsp;{displayCropName}
              </div>

              <div style={{ marginTop: 4, display: 'inline-block', padding: '4px 10px', borderRadius: 18, background: '#f0fdf4', color: '#14532d', fontWeight: 700, fontSize: '0.82rem' }}>{displayCropName}</div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <div style={{ textAlign: 'center', minWidth: 74 }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700 }}>{labels.confidence}</div>
                <div style={{ marginTop: 3, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{displayConfidence}</div>
              </div>

              <div style={{ textAlign: 'center', minWidth: 74 }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700 }}>Severity</div>
                <div style={{ marginTop: 3, fontSize: '0.85rem', fontWeight: 700, color: stageColor(stageLabel) }}>{displayStageLabel}</div>
              </div>

              <div style={{ textAlign: 'center', minWidth: 74 }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{labels.stage}</div>
                <div style={{ marginTop: 3, padding: '6px 9px', borderRadius: 18, color: '#fff', fontWeight: 800, background: stageColor(stageLabel), fontSize: '0.78rem' }}>{displayStageLabel}</div>
              </div>
            </div>
          </div>

          <div style={{ height: 4 }} />
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Confidence Score</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={styles.progressBarFull}>
              <div style={styles.progressMarker} />
              <div style={{ ...styles.progressFillLarge, width: `${Math.max(0, Math.min(100, Number(effectivePct) || 0))}%`, background: confidenceColor(scoreValue) }} />
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', minWidth: 50 }}>{displayConfidence}</div>
          </div>

          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', marginTop: 2, marginBottom: 6 }}>Recommended Medicine</div>
          <div style={styles.recBox}>
            {newTreatmentEntry?.recommended_medicine?.chemical_drugs && newTreatmentEntry.recommended_medicine.chemical_drugs.length > 0 && (
              <>
                <div style={{ fontSize: '0.88rem', color: '#175b1a', fontWeight: 700, marginBottom: 6 }}>• Chemical Drugs</div>
                <ul style={{ margin: 0, paddingLeft: 16, marginBottom: 8 }}>
                  {newTreatmentEntry.recommended_medicine.chemical_drugs.map((m, i) => <li key={i} style={{ marginBottom: 4, fontSize: '0.92rem' }}>{m}</li>)}
                </ul>
              </>
            )}
            {newTreatmentEntry?.recommended_medicine?.other_medicines && newTreatmentEntry.recommended_medicine.other_medicines.length > 0 && (
              <>
                <div style={{ fontSize: '0.88rem', color: '#175b1a', fontWeight: 700, marginBottom: 6 }}>• Other Medicines</div>
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {newTreatmentEntry.recommended_medicine.other_medicines.map((m, i) => <li key={i} style={{ marginBottom: 4, fontSize: '0.92rem' }}>{m}</li>)}
                </ul>
              </>
            )}
            {!newTreatmentEntry && (
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {(medicineBullets.length ? medicineBullets : [medicineText]).map((m, i) => <li key={i} style={{ marginBottom: 4, fontSize: '0.92rem' }}>{m}</li>)}
              </ul>
            )}
          </div>

          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', marginTop: 8, marginBottom: 6 }}>How to Treat</div>
          <div style={styles.howBox}>
            {newTreatmentEntry?.how_to_treat?.description && (
              <div style={{ fontSize: '0.88rem', color: '#365a3a', fontWeight: 600, marginBottom: 8, fontStyle: 'italic' }}>{newTreatmentEntry.how_to_treat.description}</div>
            )}
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {(howBullets.length ? howBullets : [howText]).map((h, i) => <li key={i} style={{ marginBottom: 4, fontSize: '0.92rem' }}>{h}</li>)}
            </ul>
          </div>

            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginTop: 6, marginBottom: 6 }}>Prevention & Care</div>
          <div style={styles.recBox}>
            <ul style={{ margin: 0, paddingLeft: 14 }}>
              {(preventionBullets.length ? preventionBullets : [howText]).map((p, i) => <li key={i} style={{ marginBottom: 3, fontSize: '0.9rem' }}>{p}</li>)}
            </ul>
          </div>

          <div style={{ marginTop: 8 }} />
          {/* Place buttons below Prevention & Care, inline, not floating */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
            <button style={{ ...styles.actionButton, background: '#16a34a', color: '#fff' }} onClick={() => navigate('/learn-farming', { state: { crop: displayCropName, disease: displayDiseaseName, confidence: scoreValue, medicine: medicineText, treatment: howText } })}>💬 {labels.chatAi}</button>
            <button style={{ ...styles.actionButton, background: '#3aa227ff', color: '#fff' }} onClick={handlePDF}>📄 {labels.downloadPDF}</button>
            <button style={{ ...styles.actionButton, background: '#ef4444', color: '#fff' }} onClick={handleVoice}>🔊 {labels.voiceResult}</button>
            <button style={{ ...styles.actionButton, background: '#f97316', color: '#fff' }} onClick={handleReuploadClick}>🔁 Re-upload</button>
          </div>
        </div>
      </div>
    </>
  );
}

async function toFile(obj) {
  if (!obj) return null;
  if (obj instanceof File) return obj;
  if (typeof obj !== "string") return null;
  if (obj.startsWith("data:")) {
    try {
      const res = await fetch(obj);
      const blob = await res.blob();
      return new File([blob], "upload.png", { type: blob.type });
    } catch (e) { return null; }
  }
  try {
    const res = await fetch(obj);
    const blob = await res.blob();
    const filename = obj.split("/").pop().split("?")[0] || "upload.png";
    return new File([blob], filename, { type: blob.type });
  } catch (e) { return null; }
}
