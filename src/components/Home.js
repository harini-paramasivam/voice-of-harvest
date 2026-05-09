import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    minHeight: "100vh",
    minWidth: "100vw",
    background: "#6B8E23",
    overflow: "hidden",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: -1
  },
  topRight: {
    position: "fixed",
    top: 28,
    right: 60,
    display: "flex",
    gap: 22,
    zIndex: 10
  },
  profileMenuBtn: {
    background: "#f7f7f7ff",
    color: "#fff",
    border: "none",
    padding: "10px 19px",
    borderRadius: "50%",
    fontSize: "1.45rem",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background .2s",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  profileMenu: {
    position: "absolute",
    top: 50,
    right: 0,
    background: "#fff",
    boxShadow: "0 4px 20px rgba(70,90,60,0.11)",
    borderRadius: "13px",
    zIndex: 22,
    minWidth: 130,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    padding: "3px 0",
    marginTop: 11
  },
  menuItem: {
    padding: "12px 23px",
    fontWeight: 600,
    color: "#194827",
    width: "100%",
    background: "#fff",
    border: "none",
    borderRadius: "10px",
    textAlign: "left",
    fontSize: "1rem",
    cursor: "pointer",
    transition: "background .14s"
  },
  menuItemLogout: {
    color: "#ff4141"
  },
  card: {
    background: "rgba(255,255,255,0.97)",
    borderRadius: 28,
    boxShadow: "0 6px 40px rgba(34, 197, 94, 0.13)",
    padding: "38px 52px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: 670,
    maxWidth: 800,
    minHeight: 600
  },
  title: {
    fontSize: "2.09rem",
    fontWeight: 700,
    color: "#3aa227ff",
    margin: "0 0 28px 0",
    letterSpacing: 1,
    textAlign: "center"
  },
  grid: {
    width: "100%",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "32px",
    marginTop: 8,
    justifyItems: "center"
  },
  sectionBox: {
    background: "#fff",
    borderRadius: "15px",
    boxShadow: "0 2px 14px rgba(0,0,0,0.07)",
    fontWeight: 600,
    fontSize: "1.19rem",
    color: "#253321",
    cursor: "pointer",
    width: 300,
    height: 108,
    minWidth: 220,
    minHeight: 108,
    maxWidth: 300,
    maxHeight: 108,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 18,
    padding: "0 15px",
    transition: "transform .13s, box-shadow .13s, border-color .13s",
    border: "2px solid #e7fae4"
  },
  sectionBoxHover: {
    transform: "scale(1.04)",
    boxShadow: "0 7px 30px 0px rgba(29, 205, 44, 0.11)",
    borderColor: "#3aa227ff"
  }
};

function SectionCard({ icon, title, onClick, extra }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{ ...styles.sectionBox, ...(hover ? styles.sectionBoxHover : {}) }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      tabIndex={0}
      onKeyPress={e => { if (e.key === "Enter") onClick(); }}
    >
      <span style={{ fontSize: "2.1rem", minWidth: 38 }}>{icon}</span>
      <span>{title}</span>
      {extra && (
        <span style={{ marginLeft: "auto", fontSize: 15, color: "#188029" }}>
          {extra}
        </span>
      )}
    </div>
  );
}

export default function Home({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();
  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState("");
  const [diseaseAlert, setDiseaseAlert] = useState(null);
  const [clock, setClock] = useState({ time: "", date: "" });

  const handleSpeakAlert = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };
  const [ui, setUi] = useState({
    welcome: "Welcome to Smart Uzhavan",
    cropUpload: "Crop Upload",
    cropSuggestion: "Crop Suggestion",
    farmingResources: "Farming Resources",
    learnFarming: "Farming AI Assistant",
    govtSchemes: "Goverment Schemes",
    diseases: "Diseases and Diagnosis",
    predictionHistory: "Prediction History",
    weather: "Weather",
    profile: "Profile",
    logout: "Logout"
  });

  // Profile menu dropdown state
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    async function fetchTranslations() {
      setUi({
        welcome: await translate("Welcome to Smart Uzhavan"),
        cropUpload: await translate("Crop Upload"),
        cropSuggestion: await translate("Crop Suggestion"),
        farmingResources: await translate("Farming Resources"),
        learnFarming: await translate("Farming AI Assistant"),
        govtSchemes: await translate("Goverment Schemes"),
        diseases: await translate("Diseases and Diagnosis"),
        predictionHistory: await translate("Prediction History"),
        weather: await translate("Weather"),
        profile: await translate("Profile"),
        logout: await translate("Logout")
      });
    }
    fetchTranslations();
  }, [translate]);

  // For closing the menu when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Real-time clock in IST timezone
  useEffect(() => {
    function updateClock() {
      const now = new Date();
      const istTime = new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      }).format(now);
      const istDate = new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        timeZone: 'Asia/Kolkata'
      }).format(now);
      setClock({ time: istTime, date: istDate });
    }
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setWeatherError("Location denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`)
          .then(res => res.json())
          .then(data => {
            if (data && data.current_weather) {
              setWeather({
                temp: Math.round(data.current_weather.temperature),
                icon: data.current_weather.weathercode || 0
              });
            }
          })
          .catch(() => setWeatherError("Weather unavailable"));

        fetch(`http://localhost:5000/disease-alert?lat=${latitude}&lon=${longitude}`)
          .then(res => res.json())
          .then(data => {
            if (data && data.disease_risk) {
              setDiseaseAlert(data);
            }
          })
          .catch(err => console.error("Disease alert fetching failed"));
      },
      () => setWeatherError("Location denied")
    );
  }, []);

  const getWeatherIcon = code => {
    if (!code) return "";
    if ([1,2,3].includes(code)) return "";
    if ([45,48].includes(code)) return "";
    if ([51,53,55,56,57].includes(code)) return "";
    if ([61,63,65,66,67,80,81,82].includes(code)) return "";
    if ([71,73,75,77,85,86].includes(code)) return "";
    if ([95,96,99].includes(code)) return "";
    if ([45,48].includes(code)) return "";
    return "";
  };

  return (
    <>
      <div style={styles.bg} />
      <div style={{
        position: "fixed",
        top: 28,
        left: 60,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 4,
        zIndex: 10,
        color: "#fff",
        fontWeight: 600,
        fontSize: "0.95rem",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}>
        <div style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: 0.5 }}>{clock.time}</div>
        <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>{clock.date}</div>
      </div>
      <div style={styles.topRight}>
        <div style={{ position: "relative" }} ref={menuRef}>
          <button
            style={styles.profileMenuBtn}
            onClick={() => setMenuOpen(m => !m)}
            aria-label="Profile Menu"
          >
            <img src="/images/profile.png" alt="Profile" style={{ width: 28, height: 28, display: 'block', objectFit: 'cover', borderRadius: '50%' }} />
          </button>
          {menuOpen && (
            <div style={styles.profileMenu}>
              <button
                style={styles.menuItem}
                onClick={() => { setMenuOpen(false); navigate("/profile"); }}
              >
                {ui.profile}
              </button>
              <button
                style={{ ...styles.menuItem, ...styles.menuItemLogout }}
                onClick={() => { setMenuOpen(false); onLogout(); }}
              >
                {ui.logout}
              </button>
            </div>
          )}
        </div>
      </div>
      <div style={{
        position: "fixed",
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
      }}>
        <div style={styles.card}>
          <div style={styles.title}>{ui.welcome}</div>
          
          {diseaseAlert && (
            <div style={{
              width: "100%", background: diseaseAlert.risk_level === "High" ? "#fff0f0" : "#fffde7",
              border: `2px solid ${diseaseAlert.risk_level === "High" ? "#ff4d4d" : "#ffb300"}`,
              borderRadius: "15px", padding: "16px 24px", marginBottom: "26px",
              display: "flex", alignItems: "center", gap: "18px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
            }}>
              <span style={{ fontSize: "2.4rem" }}>
                {diseaseAlert.risk_level === "High" ? "🚨" : "⚠️"}
              </span>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: "0 0 6px 0", color: "#222", fontSize: "1.1rem" }}>
                  Weather Alert: {diseaseAlert.disease_risk} Risk
                </h4>
                <p style={{ margin: 0, fontSize: "0.95rem", color: "#444", lineHeight: "1.4" }}>
                  {diseaseAlert.warning_message}
                </p>
              </div>
              <button 
                onClick={() => handleSpeakAlert(diseaseAlert.warning_message)}
                style={{
                  background: "#3aa227", color: "#fff", border: "none", borderRadius: "50%",
                  width: "50px", height: "50px", fontSize: "1.4rem", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 3px 8px rgba(58, 162, 39, 0.4)",
                  transition: "transform 0.2s"
                }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                title="Listen out loud"
              >
                🔊
              </button>
            </div>
          )}

          <div style={styles.grid}>
            <SectionCard
              icon=""
              title={ui.cropUpload}
              onClick={() => navigate("/crop-upload")}
            />
            <SectionCard
              icon=""
              title={ui.cropSuggestion}
              onClick={() => navigate("/crop-suggestion")}
            />
            <SectionCard
              icon=""
              title={ui.farmingResources}
              onClick={() => navigate("/farming-resources")}
            />
            <SectionCard
              icon=""
              title={ui.learnFarming}
              onClick={() => navigate("/learn-farming")}
            />
            <SectionCard
              icon=""
              title={ui.govtSchemes}
              onClick={() => navigate("/govt-schemes")}
            />
            <SectionCard
              icon=""
              title={ui.diseases}
              onClick={() => navigate("/diseases-diagnosis")}
            />
            <SectionCard
              icon=""
              title={ui.predictionHistory}
              onClick={() => navigate("/prediction-history")}
            />
            <SectionCard
              icon="🗺️"
              title="Live Outbreak Map"
              onClick={() => navigate("/disease-map")}
            />
            <SectionCard
              icon={
                weather
                  ? getWeatherIcon(weather.icon)
                  : ""
              }
              title={ui.weather}
              extra={
                weather
                  ? `${weather.temp}°C`
                  : weatherError
                    ? weatherError
                    : "Loading..."
              }
              //onClick={() => navigate("/weather")}
            />
          </div>
        </div>
      </div>
    </>
  );
}
