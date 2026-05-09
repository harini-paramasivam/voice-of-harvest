import React, { useState } from "react";

function Stores() {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);

  function handleImageChange(e) {
    const file = e.target.files[0];
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Replace with real API call
    setResult({
      disease: "Example Disease",
      confidence: "95%",
      severity: "High",
      diagnosis: "Apply recommended medicine and keep area ventilated.",
      tips: "Use organic treatment and monitor daily.",
      weather: "Cloudy, 25°C",
      pdf: "Report_Placeholder.pdf"
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: "auto" }}>
      <h2>Upload Crop Image</h2>
      <input type="file" accept="image/*" onChange={handleImageChange} required /><br/>
      {preview && <img src={preview} alt="Preview" style={{ maxWidth: '100%', marginTop: 10 }} />}<br/>
      <button type="submit">Predict</button>
      {result &&
        <div style={{ marginTop: 20, padding: 10, backgroundColor: "#f9f9f9", borderRadius: 8 }}>
          <h3>Result</h3>
          <p><strong>Disease:</strong> {result.disease}</p>
          <p><strong>Confidence:</strong> {result.confidence}</p>
          <p><strong>Severity:</strong> {result.severity}</p>
          <p><strong>Diagnosis:</strong> {result.diagnosis}</p>
          <p><strong>Tips:</strong> {result.tips}</p>
          <p><strong>Weather:</strong> {result.weather}</p>
          <p>
            <strong>PDF Report:</strong>
            <a href="#" download>{result.pdf}</a>
          </p>
        </div>
      }
    </form>
  );
}
export default Stores;
