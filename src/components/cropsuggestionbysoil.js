import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import statesList from "../data/states.json";
import soilDefaults from "../data/soil_defaults.json";
import { useLanguage } from "../context/LanguageContext";

// Unique soil types for dropdown
const soilTypes = [...new Set(soilDefaults.map(soil => soil.soilType))];

const styles = {
  bg: {
    height: "100%",
    width: "100%",
    background: "#3aa227ff",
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
    zIndex: 10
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
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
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
  form: {
    background: "#fff",
    padding: "30px",
    borderRadius: "15px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "90%",
    maxWidth: 660,
    boxShadow: "0 2.5px 14px rgba(34, 197, 94, 0.10)",
    marginBottom: "20px"
  },
  formTitle: {
    fontSize: "1.22rem",
    fontWeight: 800,
    color: "#178d34",
    marginBottom: 14,
    textAlign: "center"
  },
  formRow: {
    display: "flex",
    flexDirection: "row",
    gap: "42px",
    width: "100%",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  col: {
    flex: 1,
    minWidth: 190,
    maxWidth: 320,
    display: "flex",
    flexDirection: "column"
  },
  label: {
    fontWeight: 600,
    color: "#179033",
    fontSize: ".97rem",
    marginBottom: 2,
    marginTop: 9
  },
  select: {
    borderRadius: 6,
    border: "1.1px solid #ccf1cd",
    padding: "6px 10px",
    fontSize: "1rem",
    outline: "none",
    background: "#fff",
    minWidth: 160,
    marginBottom: 4
  },
  input: {
    borderRadius: 6,
    border: "1.1px solid #ccf1cd",
    padding: "6px 10px",
    fontSize: "1rem",
    outline: "none",
    background: "#f9fff8",
    marginBottom: 4,
    width: "100%",
  },
  btn: {
    background: "#159d22",
    color: "#fff",
    padding: "12px 0",
    border: "none",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.07rem",
    cursor: "pointer",
    width: "80%",
    margin: "22px auto 0 auto"
  },
  loadingBtn: {
    background: "#159d22",
    color: "#fff",
    padding: "12px 0",
    border: "none",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.07rem",
    width: "80%",
    margin: "22px auto 0 auto",
    cursor: "not-allowed",
    opacity: 0.7
  }
};

const fetchWeather = async (lat, lon, setWeather) => {
  try {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const hour = now.getHours();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,relative_humidity_2m&start_date=${dateStr}&end_date=${dateStr}&timezone=Asia%2FKolkata`;
    const response = await fetch(url);
    const data = await response.json();
    const temps = data.hourly?.temperature_2m;
    const rains = data.hourly?.precipitation;
    const humids = data.hourly?.relative_humidity_2m;
    const temp = temps ? temps[hour] : "";
    const rainfall = rains ? rains[hour] : "";
    const humidity = humids ? humids[hour] : "";
    setWeather({
      temperature: (temp !== undefined ? temp : "").toString(),
      rainfall: (rainfall !== undefined ? rainfall : "").toString(),
      humidity: (humidity !== undefined ? humidity : "").toString()
    });
  } catch {
    setWeather({ temperature: "", rainfall: "", humidity: "" });
  }
};

export default function SuggestionBySoil({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();
  const [selectedState, setSelectedState] = useState(statesList[0]?.name || "");
  const [soilType, setSoilType] = useState(soilTypes[0] || "");
  const [weather, setWeather] = useState({ temperature: "", rainfall: "", humidity: "" });
  const [loading, setLoading] = useState(false);

  const stateObj = statesList.find(s => s.name === selectedState);
  const soilVals = soilDefaults.find(s => s.soilType === soilType) || {};

  const [ui, setUi] = useState({
    formTitle: "Suggestion by Soil and State",
    state: "State",
    soilType: "Soil Type",
    nitrogen: "N (Nitrogen)",
    phosphorus: "P (Phosphorous)",
    potassium: "K (Potassium)",
    ph: "pH",
    humidity: "Humidity (%)",
    temperature: "Temperature (°C)",
    rainfall: "Rainfall (mm)",
    getSuggestion: "Get Suggestion",
    analyzing: "Analyzing...",
    back: "Back"
  });

  useEffect(() => {
    if (stateObj) fetchWeather(stateObj.lat, stateObj.lon, setWeather);
  }, [selectedState, stateObj]);

  useEffect(() => {
    async function getTranslations() {
      try {
        setUi({
          formTitle: await translate("Suggestion by Soil and State"),
          state: await translate("State"),
          soilType: await translate("Soil Type"),
          nitrogen: await translate("N (Nitrogen)"),
          phosphorus: await translate("P (Phosphorous)"),
          potassium: await translate("K (Potassium)"),
          ph: await translate("pH"),
          humidity: await translate("Humidity (%)"),
          temperature: await translate("Temperature (°C)"),
          rainfall: await translate("Rainfall (mm)"),
          getSuggestion: await translate("Get Suggestion"),
          analyzing: await translate("Analyzing..."),
          back: await translate("Back")
        });
      } catch (e) {}
    }
    getTranslations();
  }, [translate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      state: selectedState,
      soilType: soilType,
      N: parseFloat(soilVals.N) || 0,
      P: parseFloat(soilVals.P) || 0,
      K: parseFloat(soilVals.K) || 0,
      ph: parseFloat(soilVals.ph) || 6.5,
      humidity: parseFloat(weather.humidity || soilVals.humidity) || 70,
      temperature: parseFloat(weather.temperature || soilVals.temperature) || 25,
      rainfall: parseFloat(weather.rainfall || soilVals.rainfall) || 100,
      source: 'soil'  // Track source for result page
    };

    try {
      // Call backend API via apiFetch so ngrok/local resolution applies
      const { apiFetch } = await import('../utils/apiBase');
      const response = await apiFetch('/recommend-crop', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      // Navigate to SEPARATE result page with complete data
      navigate("/suggestion-result", { 
        state: { 
          ...payload,
          recommended_crop: data.recommended_crop || 'Rice',
          top_crops: data.top_crops || [],
          source: 'soil'
        } 
      });
    } catch (error) {
      console.error('Backend error:', error);
      // Fallback - navigate with input data only
      navigate("/suggestion-result", { 
        state: { 
          ...payload, 
          recommended_crop: 'Rice (Fallback)',
          top_crops: [],
          source: 'soil'
        } 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={styles.bg}></div>
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/crop-suggestion")}>
          ⬅ {ui.back}
        </button>
      </div>
      <div style={styles.container}>
        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.formTitle}>{ui.formTitle}</div>
          <div style={styles.formRow}>
            <div style={styles.col}>
              <label style={styles.label}>{ui.state}</label>
              <select
                style={styles.select}
                value={selectedState}
                onChange={e => setSelectedState(e.target.value)}
              >
                {statesList.map(st => (
                  <option key={st.name} value={st.name}>{st.name}</option>
                ))}
              </select>
              <label style={styles.label}>{ui.soilType}</label>
              <select
                style={styles.select}
                value={soilType}
                onChange={e => setSoilType(e.target.value)}
              >
                {soilTypes.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <label style={styles.label}>{ui.nitrogen}</label>
              <input style={styles.input} value={soilVals.N ?? ""} readOnly />
              <label style={styles.label}>{ui.phosphorus}</label>
              <input style={styles.input} value={soilVals.P ?? ""} readOnly />
              <label style={styles.label}>{ui.potassium}</label>
              <input style={styles.input} value={soilVals.K ?? ""} readOnly />
              <label style={styles.label}>{ui.ph}</label>
              <input style={styles.input} value={soilVals.ph ?? ""} readOnly />
              <label style={styles.label}>{ui.humidity}</label>
              <input style={styles.input} value={soilVals.humidity ?? ""} readOnly />
            </div>
            <div style={styles.col}>
              <label style={styles.label}>{ui.temperature}</label>
              <input
                style={styles.input}
                value={
                  weather.temperature !== ""
                    ? weather.temperature
                    : (soilVals.temperature ?? "")
                }
                readOnly
              />
              <label style={styles.label}>{ui.rainfall}</label>
              <input
                style={styles.input}
                value={
                  weather.rainfall !== ""
                    ? weather.rainfall
                    : (soilVals.rainfall ?? "")
                }
                readOnly
              />
            </div>
          </div>
          <button 
            style={loading ? styles.loadingBtn : styles.btn} 
            type="submit" 
            disabled={loading}
          >
            {loading ? ui.analyzing : ui.getSuggestion}
          </button>
        </form>
      </div>
    </>
  );
}
