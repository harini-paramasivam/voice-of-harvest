import React, { useState } from "react";
import { jsPDF } from 'jspdf';
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    height: "100%",
    width: "100%",
    background: "#6B8E23",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: -1,
  },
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
  container: {
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflowX: "hidden",
    padding: "40px 0",
  },
  card: {
    background: "#fff",
    borderRadius: 22,
    boxShadow: "0 8px 36px rgba(34, 197, 94, 0.12)",
    padding: "35px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "90%",
    maxWidth: 500,
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 700,
    color: "#6B8E23",
    marginBottom: 24,
    textAlign: "center",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    width: "100%",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "#21542d",
    marginBottom: 6,
  },
  input: {
    padding: "10px 14px",
    borderRadius: 8,
    border: "1px solid #ccebc4",
    fontSize: "1rem",
    outline: "none",
    background: "#f9fff8",
    transition: "border .2s",
  },
  fullWidth: {
    gridColumn: "1 / -1",
  },
  submitBtn: {
    background: "#6B8E23",
    color: "#fff",
    border: "none",
    padding: "14px 0",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.1rem",
    cursor: "pointer",
    width: "100%",
    marginTop: 24,
    boxShadow: "0 2px 8px rgba(21, 157, 34, 0.2)",
  },
  loadingBtn: {
    background: "#6B8E23",
    color: "#fff",
    border: "none",
    padding: "14px 0",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.1rem",
    width: "100%",
    marginTop: 24,
    boxShadow: "0 2px 8px rgba(21, 157, 34, 0.2)",
    cursor: "not-allowed",
    opacity: 0.7
  },
  error: {
    color: "#d32f2f",
    marginTop: 12,
    fontSize: "0.95rem",
    textAlign: "center",
  }
};

export default function CropSuggestionByValues() {
  const navigate = useNavigate();
  const { translate } = useLanguage();
  
  const [formData, setFormData] = useState({
    N: "",
    P: "",
    K: "",
    ph: "",
    temperature: "",
    humidity: "",
    rainfall: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [ui, setUi] = useState({
    title: "Enter Soil & Weather Data",
    nitrogen: "Nitrogen (N)",
    phosphorus: "Phosphorus (P)",
    potassium: "Potassium (K)",
    ph: "pH Level",
    temperature: "Temperature (°C)",
    humidity: "Humidity (%)",
    rainfall: "Rainfall (mm)",
    getSuggestion: "Get Suggestion",
    analyzing: "Analyzing...",
    back: "Back",
    errorBackend: "Network error: Ensure backend is running at port 5000.",
    errorServer: "Failed to connect to server"
  });

  // Translate labels
  React.useEffect(() => {
    async function getTranslations() {
      try {
        setUi({
          title: await translate("Enter Soil & Weather Data"),
          nitrogen: await translate("Nitrogen (N)"),
          phosphorus: await translate("Phosphorus (P)"),
          potassium: await translate("Potassium (K)"),
          ph: await translate("pH Level"),
          temperature: await translate("Temperature (°C)"),
          humidity: await translate("Humidity (%)"),
          rainfall: await translate("Rainfall (mm)"),
          getSuggestion: await translate("Get Suggestion"),
          analyzing: await translate("Analyzing..."),
          back: await translate("Back"),
          errorBackend: await translate("Network error: Ensure backend is running at port 5000."),
          errorServer: await translate("Failed to connect to server")
        });
      } catch (e) {
        // Keep English if translation fails
      }
    }
    getTranslations();
  }, [translate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Prepare payload (convert strings to numbers)
    const payload = {
      N: parseFloat(formData.N),
      P: parseFloat(formData.P),
      K: parseFloat(formData.K),
      ph: parseFloat(formData.ph),
      temperature: parseFloat(formData.temperature),
      humidity: parseFloat(formData.humidity),
      rainfall: parseFloat(formData.rainfall),
      source: 'values'  // Track source for result page
    };

    try {
      const { apiFetch } = await import("../utils/apiBase");
      const resp = await apiFetch("/recommend-crop", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        throw new Error(ui.errorServer);
      }

      const data = await resp.json();

      // ✅ Navigate to SEPARATE result page with complete data
      navigate("/suggestion-result", { 
        state: { 
          ...payload,
          state: 'Manual Input',  // For display in results
          soilType: 'Custom Values',
          recommended_crop: data.recommended_crop || 'Rice',
          top_crops: data.top_crops || [],
          source: 'values'
        } 
      });
      
    } catch (err) {
      console.error('Backend error:', err);
      // Fallback - navigate with input data only
      navigate("/suggestion-result", { 
        state: { 
          ...payload,
          state: 'Manual Input',
          soilType: 'Custom Values',
          recommended_crop: 'Rice (Fallback)',
          top_crops: [],
          source: 'values'
        } 
      });
    } finally {
      setLoading(false);
    }
  };

  // helper: capitalize first character
  const capitalizeStart = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).trim();
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  function downloadPDF() {
    try {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Smart Uzhavan', 40, 60);
      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.text('AI based crop disease and management', 40, 80);

      const payload = {
        state: 'Manual Input',
        soilType: 'Custom Values',
        N: formData.N || '',
        P: formData.P || '',
        K: formData.K || '',
        ph: formData.ph || '',
        temperature: formData.temperature || '',
        humidity: formData.humidity || '',
        rainfall: formData.rainfall || ''
      };

      const attrs = [
        ['State', payload.state || 'Manual Input'],
        ['Soil Type', payload.soilType || 'Custom Values'],
        ['N (Nitrogen)', payload.N || ''],
        ['P (Phosphorus)', payload.P || ''],
        ['K (Potassium)', payload.K || ''],
        ['pH', payload.ph || ''],
        ['Temperature (°C)', payload.temperature || ''],
        ['Humidity (%)', payload.humidity || ''],
        ['Rainfall (mm)', payload.rainfall || '']
      ];

      // table layout
      const startX = 40;
      const col1 = 84;
      const col2 = 221;
      const col3 = 209;
      let y = 110;

      doc.setFillColor(23, 158, 33);
      doc.setDrawColor(23, 158, 33);
      doc.rect(startX, y - 12, col1 + col2 + col3, 22, 'F');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text('S.No', startX + 8, y);
      doc.text('Description', startX + col1 + 8, y);
      doc.text('Values', startX + col1 + col2 + 8, y);
      doc.setTextColor(0, 0, 0);
      y += 22;

      doc.setFontSize(10);
      for (let i = 0; i < attrs.length; i++) {
        const r = attrs[i];
        if (i % 2 === 0) {
          doc.setFillColor(240, 255, 240);
          doc.rect(startX, y - 12, col1 + col2 + col3, 20, 'F');
        }
        doc.setDrawColor(220, 220, 220);
        doc.rect(startX, y - 12, col1, 20, 'S');
        doc.rect(startX + col1, y - 12, col2, 20, 'S');
        doc.rect(startX + col1 + col2, y - 12, col3, 20, 'S');

        doc.text(String(i + 1), startX + 8, y + 4);
        doc.text(String(r[0]), startX + col1 + 8, y + 4);
        doc.text(String(r[1]), startX + col1 + col2 + 8, y + 4);
        y += 20;
      }

      y += 8;
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(23, 158, 33);
      doc.text('Result', startX, y);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      y += 18;

      // no top crops available yet — print placeholder
      doc.setFillColor(23, 158, 33);
      doc.rect(startX, y - 12, 520, 22, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('S.No', startX + 8, y);
      doc.text('Crop Recommended', startX + 120, y);
      doc.setTextColor(0, 0, 0);
      y += 22;

      doc.setFontSize(10);
      doc.setFillColor(248, 255, 248);
      doc.rect(startX, y - 10, 520, 18, 'F');
      doc.text('1', startX + 8, y + 2);
      doc.text('No recommendation yet', startX + 120, y + 2);

      try { doc.save('crop_recommendation_values.pdf'); }
      catch (e) {
        const ab = doc.output('arraybuffer');
        const blob = new Blob([ab], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'crop_recommendation_values.pdf'; a.click();
        setTimeout(() => { URL.revokeObjectURL(url); }, 700);
      }
    } catch (err) {
      console.error('PDF error', err);
    }
  }

  return (
    <>
      <div style={styles.bg}></div>
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/crop-suggestion")}>
          ⬅ {ui.back}
        </button>
      </div>

      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.title}>{ui.title}</div>
          
          <form onSubmit={handleSubmit} style={styles.formGrid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.nitrogen}</label>
              <input
                style={styles.input}
                name="N"
                type="number"
                placeholder="e.g. 90"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.phosphorus}</label>
              <input
                style={styles.input}
                name="P"
                type="number"
                placeholder="e.g. 42"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.potassium}</label>
              <input
                style={styles.input}
                name="K"
                type="number"
                placeholder="e.g. 43"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.ph}</label>
              <input
                style={styles.input}
                name="ph"
                type="number"
                step="0.1"
                placeholder="e.g. 6.5"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.temperature}</label>
              <input
                style={styles.input}
                name="temperature"
                type="number"
                step="0.1"
                placeholder="e.g. 20.8"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{ui.humidity}</label>
              <input
                style={styles.input}
                name="humidity"
                type="number"
                step="0.1"
                placeholder="e.g. 82.0"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={{ ...styles.inputGroup, ...styles.fullWidth }}>
              <label style={styles.label}>{ui.rainfall}</label>
              <input
                style={styles.input}
                name="rainfall"
                type="number"
                step="0.1"
                placeholder="e.g. 202.9"
                required
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              style={loading ? styles.loadingBtn : { ...styles.submitBtn, ...styles.fullWidth }}
              disabled={loading}
            >
              {loading ? ui.analyzing : ui.getSuggestion}
            </button>
            <button
              type="button"
              onClick={downloadPDF}
              style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, border: '1px solid #ccebc4', background: '#ffffff', cursor: 'pointer', fontWeight: 700 }}
            >
              Download PDF (Inputs)
            </button>
          </form>

          {error && <div style={styles.error}>{error}</div>}
        </div>
      </div>
    </>
  );
}
