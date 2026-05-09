import React, { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";

// Helper component to center the map dynamically with a closer zoom
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      // Zoom level 16 is close enough to see specific buildings/colleges/streets
      map.flyTo(center, 16, { animate: true, duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

// Haversine formula to calculate distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default function DiseaseMap() {
  const [outbreaks, setOutbreaks] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null); 
  const [nearbyThreats, setNearbyThreats] = useState([]);
  const [aiWarning, setAiWarning] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const navigate = useNavigate();

  // Inject Custom Radar Pulse Animations directly into the DOM
  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = `
      @keyframes mapRadarPulse {
        0% { box-shadow: 0 0 0 0 rgba(255, 0, 0, 0.7); transform: scale(0.95); opacity: 0.9; }
        70% { box-shadow: 0 0 0 35px rgba(255, 0, 0, 0); transform: scale(1.1); opacity: 0.8; }
        100% { box-shadow: 0 0 0 0 rgba(255, 0, 0, 0); transform: scale(0.95); opacity: 0.5; }
      }
      @keyframes blueRadarPulse {
        0% { box-shadow: 0 0 0 0 rgba(0, 85, 255, 0.7); transform: scale(0.95); opacity: 0.9; }
        70% { box-shadow: 0 0 0 20px rgba(0, 85, 255, 0); transform: scale(1.1); opacity: 0.8;}
        100% { box-shadow: 0 0 0 0 rgba(0, 85, 255, 0); transform: scale(0.95); opacity: 0.5;}
      }
      @keyframes orangeRadarPulse {
        0% { box-shadow: 0 0 0 0 rgba(255, 140, 0, 0.7); transform: scale(0.95); opacity: 0.9; }
        70% { box-shadow: 0 0 0 25px rgba(255, 140, 0, 0); transform: scale(1.1); opacity: 0.8;}
        100% { box-shadow: 0 0 0 0 rgba(255, 140, 0, 0); transform: scale(0.95); opacity: 0.5;}
      }
      .custom-radar-icon { background: transparent; border: none; }
    `;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  // 1. Initial Load: Fetch Outbreaks & Request Location Independently
  useEffect(() => {
    // Fetch outbreaks
    fetch("http://localhost:5000/outbreaks")
      .then(res => res.json())
      .then(data => {
        setOutbreaks(data.outbreaks || []);
      })
      .catch(err => console.error("Failed to load map data:", err));

    // Request high-accuracy Location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation([latitude, longitude]);
          setGeoError(null);
        },
        (err) => {
          console.error("Geolocation error:", err);
          setGeoError("Unable to retrieve location. Please check browser permissions.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setGeoError("Geolocation is not supported by your browser.");
    }
  }, []);

  // 2. Derive Distances when both Location and Outbreaks exist
  useEffect(() => {
    if (currentLocation && outbreaks.length > 0) {
      const [lat, lon] = currentLocation;
      const threats = outbreaks.map(ob => ({
        ...ob,
        distance: calculateDistance(lat, lon, ob.lat, ob.lon),
        isHighRisk: ob.disease.toLowerCase().includes("blight") || ob.disease.toLowerCase().includes("rust")
      })).filter(ob => ob.distance < 50 && ob.isHighRisk)
         .sort((a, b) => a.distance - b.distance)
         .slice(0, 5);

      setNearbyThreats(threats);
    }
  }, [currentLocation, outbreaks]);

  // 3. Fetch AI Warning once Location is found
  useEffect(() => {
    if (currentLocation) {
      const [lat, lon] = currentLocation;
      fetch(`http://localhost:5000/disease-alert?lat=${lat}&lon=${lon}&crop=General Crops`)
        .then(res => res.json())
        .then(alertData => {
          if(!alertData.error) {
            setAiWarning(alertData);
          }
        })
        .catch(err => console.error("Failed to load AI alert:", err));
    }
  }, [currentLocation]);

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", position: "relative" }}>
      
      {/* SIDE PANEL */}
      <div style={{ 
        width: "350px", 
        background: "#f8f9fa", 
        padding: "20px", 
        overflowY: "auto", 
        boxShadow: "2px 0 10px rgba(0,0,0,0.1)", 
        zIndex: 1000 
      }}>
        <button 
          onClick={() => navigate("/home")} 
          style={{ 
            width: "100%", padding: "10px", background: "#168d17", color: "#fff",
            borderRadius: 8, border: "none", cursor: "pointer", fontWeight: "bold",
            marginBottom: "20px"
          }}
        >
          ⬅ Back to Dashboard
        </button>

        <h2 style={{ fontSize: "1.5rem", color: "#333", marginBottom: "15px" }}>Live Disease Radar</h2>

        {/* Proactive AI Warning */}
        {aiWarning && (
          <div style={{ 
            background: aiWarning.risk_level === "High" ? "#ffcccc" : "#ffe6cc", 
            padding: "15px", borderRadius: "8px", marginBottom: "20px",
            borderLeft: `5px solid ${aiWarning.risk_level === "High" ? "#ff0000" : "#ff8c00"}`
          }}>
            <h3 style={{ margin: "0 0 10px 0", color: "#d32f2f", fontSize: "1.2rem" }}>
              ⚠️ Proactive AI Alert
            </h3>
            <p style={{ margin: "0 0 5px 0", fontWeight: "bold" }}>Risk: {aiWarning.disease_risk}</p>
            <p style={{ margin: "0", fontSize: "0.95rem", color: "#444" }}>{aiWarning.warning_message}</p>
          </div>
        )}

        {/* Nearby High-Risk Diseases */}
        <h3 style={{ fontSize: "1.2rem", color: "#555", borderBottom: "2px solid #ddd", paddingBottom: "5px" }}>
          Nearby High-Risk Threats (50km)
        </h3>
        
        {geoError && <p style={{ color: "#d32f2f", fontWeight: "bold", marginTop: "10px" }}>{geoError}</p>}
        {!currentLocation && !geoError && <p style={{ color: "#777", fontStyle: "italic", marginTop: "10px" }}>GPS Locating (High Accuracy)...</p>}
        {currentLocation && nearbyThreats.length === 0 && (
          <p style={{ color: "#2e7d32", fontWeight: "bolder", marginTop: "10px" }}>✅ No high-risk outbreaks detected near you.</p>
        )}

        {nearbyThreats.map((threat, idx) => (
          <div key={idx} style={{ 
            background: "#fff", padding: "12px", borderRadius: "8px", 
            marginTop: "10px", marginBottom: "10px", border: "1px solid #ffcccc",
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)"
          }}>
            <strong style={{ display: "block", color: "#d32f2f", fontSize: "1.1rem" }}>{threat.disease}</strong>
            <span style={{ display: "block", color: "#555", fontSize: "0.9rem", marginTop: "4px" }}>
              Crop: {threat.crop} | Distance: {threat.distance.toFixed(1)} km
            </span>
            <span style={{ display: "block", color: "#888", fontSize: "0.8rem", marginTop: "6px" }}>
              Reported: {new Date(threat.date).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>

      {/* MAP CONTAINER */}
      <div style={{ flex: 1, position: "relative" }}>
        <MapContainer 
          center={currentLocation || [20, 77]} 
          zoom={currentLocation ? 16 : 5} 
          style={{ height: "100%", width: "100%", zIndex: 1 }}
        >
          {currentLocation && <MapUpdater center={currentLocation} />}
          <TileLayer
            url="http://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
          />
          
          {/* User Location Marker */}
          {currentLocation && (
             <Marker
               position={currentLocation}
               icon={L.divIcon({
                 className: 'custom-radar-icon',
                 html: `<div style="width: 15px; height: 15px; background: #0055ff; border-radius: 50%; border: 2.5px solid white; animation: blueRadarPulse 1.8s infinite;"></div>`,
                 iconSize: [15, 15],
                 iconAnchor: [7.5, 7.5]
               })}
             >
               <Popup><strong>You are here!</strong></Popup>
             </Marker>
          )}

          {outbreaks.map((ob, idx) => {
            const isHighRisk = ob.disease.toLowerCase().includes("blight") || ob.disease.toLowerCase().includes("rust");
            const color = isHighRisk ? "#ff0000" : "#ff8c00";
            const anim = isHighRisk ? "mapRadarPulse 1.2s infinite" : "orangeRadarPulse 1.6s infinite";
            const size = isHighRisk ? 20 : 16;

            return (
              <Marker
                key={idx}
                position={[ob.lat, ob.lon]}
                icon={L.divIcon({
                  className: 'custom-radar-icon',
                  html: `<div style="width: ${size}px; height: ${size}px; background: ${color}; border-radius: 50%; border: 2px solid white; animation: ${anim};"></div>`,
                  iconSize: [size, size],
                  iconAnchor: [size/2, size/2]
                })}
              >
                <Popup>
                  <strong style={{fontSize: "1.1rem", color: "#333"}}>{ob.disease.replace(/_/g, " ")}</strong><br/>
                  <span style={{color: "#555"}}>Crop: <strong>{ob.crop}</strong></span><br/>
                  <span style={{color: "#888", fontSize: "0.85rem"}}>Reported: {new Date(ob.date).toLocaleDateString()}</span>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
