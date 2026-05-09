import React, { useState, useEffect, useRef } from "react";
import { apiFetch } from "../utils/apiBase";
import { useNavigate } from "react-router-dom";

const styles = {
  bg: {
    height: "100vh",
    width: "100vw",
    background: "#6B8E23",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: -1,
    overflow: "hidden"
  },
  topRight: {
    position: "fixed",
    top: 22,
    right: 44,
    display: "flex",
    gap: "18px",
    zIndex: 10
  },
  backBtn: {
    background: "#ffffff",
    color: "#000",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  container: {
    height: "100vh",
    width: "100vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  form: {
    background: "#fff",
    padding: "30px 24px 20px 24px",
    borderRadius: "17px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: 350,
    maxWidth: 440,
    width: "97vw",
    boxShadow: "0 3px 16px rgba(34,197,94,0.08)"
  },
  title: {
    fontSize: "1.18rem",
    fontWeight: 800,
    color: "#168d17",
    marginBottom: 16,
    textAlign: "center"
  },
  input: {
    display: "none"
  },
  uploadLabel: {
    background: "#f9fff3",
    border: "2.5px dashed #82e278",
    color: "#144e0f",
    borderRadius: 11,
    padding: "33px 15px",
    fontWeight: 600,
    cursor: "pointer",
    width: 340,
    minWidth: 230,
    maxWidth: 375,
    textAlign: "center",
    marginBottom: 15,
    fontSize: "1.16rem",
    transition: "background .13s",
    display: "block"
  },
  voiceBtn: {
    background: "#0ea5e9",
    color: "#fff",
    border: "none",
    borderRadius: 11,
    padding: "16px 15px",
    fontWeight: 700,
    cursor: "pointer",
    width: 340,
    minWidth: 230,
    maxWidth: 375,
    textAlign: "center",
    marginBottom: 20,
    fontSize: "1.1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxShadow: "0 4px 12px rgba(14, 165, 233, 0.25)"
  },
  voiceBtnActive: {
    background: "#ef4444",
    animation: "pulse 1.5s infinite"
  },
  previewRow: {
    display: "flex",
    flexDirection: "row",
    gap: 18,
    marginBottom: 13,
    justifyContent: "center",
    width: "100%"
  },
  previewImgBox: {
    position: "relative",
    width: 104,
    height: 104,
    borderRadius: 10,
    overflow: "hidden",
    border: "2.1px solid #baf9ac",
    background: "#f8fcf8"
  },
  previewImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: 10
  },
  removeBtn: {
    position: "absolute",
    top: -10,
    right: -10,
    background: "#fd4141",
    color: "#fff",
    border: "none",
    borderRadius: "100%",
    width: 30,
    height: 30,
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "1.38rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 1px 8px rgba(40, 70, 30, .12)"
  },
  btn: {
    background: "#159d22",
    color: "#fff",
    padding: "16px 0",
    border: "none",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.145rem",
    cursor: "pointer",
    width: "92%",
    margin: "12px auto 0 auto",
    textAlign: "center"
  },
  cropSelect: {
    width: "92%",
    padding: "12px 16px",
    borderRadius: 8,
    border: "1px solid #dfe",
    background: "#fff",
    fontSize: "1.05rem",
    cursor: "pointer",
    marginBottom: 16
  }
};

export default function CropUpload() {
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = `@keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.7; transform: scale(0.98); } 100% { opacity: 1; } }`;
    document.head.appendChild(styleSheet);

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "auto";
      document.head.removeChild(styleSheet);
    };
  }, []);

  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [cropList, setCropList] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);
  const [cropLoadError, setCropLoadError] = useState(null);
  const [location, setLocation] = useState(null);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        err => console.log("Location skipped or denied")
      );
    }
  }, []);

  // ---------------- LOAD CROP LIST ----------------
  useEffect(() => {
    apiFetch('/crop-list')
      .then((r) => r.json())
      .then((data) => {
        let crops = Array.isArray(data) ? data : [];
        crops = crops.map((item) => typeof item === "string" ? item : item.name || item.label || "");
        crops = crops.filter((c) => c.length > 0);
        if (crops.length > 0) {
          setCropList(crops);
          setCropLoadError(null);
          return;
        }
        throw new Error('empty-crop-list');
      })
      .catch(async () => {
        try {
          const r = await fetch('/crop-list.json');
          if (r.ok) {
            const data = await r.json();
            const crops = Array.isArray(data) ? data : [];
            if (crops.length > 0) {
              setCropList(crops.map(c => typeof c === 'string' ? c : (c.name||c.label||'')).filter(Boolean));
              setCropLoadError(null);
              return;
            }
          }
        } catch (e) {}
        setCropList(["Rice", "Tomato", "Potato", "Apple", "Maize"]);
        setCropLoadError(null);
      });
  }, []);

  // ---------------- SUBMIT HANDLER ----------------
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!selectedCrop) return alert("Please select a crop.");
    if (images.length === 0) return alert("Please upload at least one image.");

    setIsPredicting(true);

    try {
      const formData = new FormData();
      images.forEach((img) => formData.append("file", img.file));
      formData.append("selected_crop", selectedCrop);
      
      if (location) {
        formData.append("lat", location.lat);
        formData.append("lon", location.lon);
      }

      const response = await apiFetch('/predict-disease', { method: 'POST', body: formData });
      const result = await response.json();

      if (result.error) {
        alert(result.error);
        setIsVoiceMode(false);
      } else {
        navigate("/result", {
          state: {
            file: images.map((i) => i.file),
            imgUrl: images.map((i) => i.url),
            crop: selectedCrop,
            prediction: result,
            autoSpeak: isVoiceMode // passes flag to result.js
          }
        });
      }
    } catch (err) {
      alert("Network error during prediction.");
      setIsVoiceMode(false);
    }

    setIsPredicting(false);
  };

  // Auto-submit when voice mode grabs an image
  useEffect(() => {
    if (isVoiceMode && images.length > 0 && selectedCrop && !isPredicting) {
      handleSubmit(null);
    }
  }, [images, selectedCrop, isVoiceMode, isPredicting]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------- TOUCHLESS VOICE ASSIST ----------------
  const startVoiceAssist = () => {
    if (isVoiceMode) return; // Prevent double trigger
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Assist features.");
      return;
    }

    setIsVoiceMode(true);
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript.toLowerCase().trim();
      console.log("Voice heard:", spoken);
      
      const cleanSpoken = spoken.replace(/[^\w\s]/g, "");
      let match = cropList.find(c => {
        const cleanC = c.toLowerCase().trim();
        return cleanSpoken.includes(cleanC) || (cleanSpoken.length >= 3 && cleanC.includes(cleanSpoken));
      });

      if (!match) {
         match = cropList[0] || "Unknown Crop"; 
      }

      setSelectedCrop(match);
      
      // Open camera instantly without waiting for text-to-speech
      if (fileInputRef.current) {
         try { fileInputRef.current.click(); } catch (e) { setIsVoiceMode(false); }
      }
    };

    recognition.onerror = (e) => {
      console.error("Voice Error:", e);
      setIsVoiceMode(false);
    };

    // Start listening immediately!
    recognition.start();
  };

  // ---------------- IMAGE UPLOAD ----------------
  const handleSelectImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 3 - images.length);

    const newImgs = files.map((file) => ({
      file,
      url: URL.createObjectURL(file)
    }));

    setImages((prev) => [...prev, ...newImgs].slice(0, 3));
  };

  const handleRemove = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <>
      <div style={styles.bg}></div>

      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/home")}>
          ⬅ Back
        </button>
      </div>

      <div style={styles.container}>
        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.title}>Crop Disease Detection</div>
          
          <button 
            type="button" 
            style={isVoiceMode ? { ...styles.voiceBtn, ...styles.voiceBtnActive } : styles.voiceBtn} 
            onClick={startVoiceAssist}
            disabled={isPredicting}
          >
            {isVoiceMode ? '🎙️ Listening & Assisting...' : '🎙️ Start Touchless Voice Assist'}
          </button>

          <select
            style={styles.cropSelect}
            required
            value={selectedCrop}
            disabled={cropLoadError || isVoiceMode}
            onChange={(e) => setSelectedCrop(e.target.value)}
          >
            <option value="">Select Crop (Required)</option>
            {cropList.map((crop, idx) => (
              <option key={idx} value={crop}>
                {crop}
              </option>
            ))}
          </select>

          {cropLoadError && (
            <div style={{ color: "#dc2626", marginBottom: 12 }}>
              ⚠️ {cropLoadError}
            </div>
          )}

          <label style={styles.uploadLabel} htmlFor="fileInput">
            + Select Crop Images (max 3)
          </label>

          <input
            id="fileInput"
            ref={fileInputRef}
            type="file"
            capture="environment"
            accept="image/*"
            multiple
            onChange={handleSelectImages}
            disabled={images.length >= 3}
            style={styles.input}
          />

          {images.length > 0 && (
            <div style={styles.previewRow}>
              {images.map((img, idx) => (
                <div key={idx} style={styles.previewImgBox}>
                  <img src={img.url} style={styles.previewImg} alt="" />
                  <button
                    type="button"
                    style={styles.removeBtn}
                    onClick={() => handleRemove(idx)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            style={styles.btn}
            type="submit"
            disabled={!selectedCrop || images.length === 0 || isPredicting}
          >
            {isPredicting ? "Processing Analysis..." : "✅ Submit for Treatment"}
          </button>
        </form>
      </div>
    </>
  );
}