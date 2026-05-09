# Analytics Dashboard

This document outlines the **Crop Disease Detection Analytics Dashboard** built with Streamlit and Plotly.

## Overview

The dashboard reads prediction data from the SQLite database (`backend/smart_uzhavan.db`, table `predictions`) and provides rich, interactive visualizations. It also allows users to upload new data or manually enter records; the plots refresh automatically when new data is added.

### Why 3D Visualization?

- **Captures multiple dimensions simultaneously**: By plotting crop type, disease severity, and prediction date in three axes, stakeholders can discern patterns that would be obscured in 2D charts (e.g. a crop that historically had low severity but suddenly spikes).
- **Contextual understanding**: Users can rotate the graph to inspect clusters, outliers, and temporal trends from different angles.
- **Improved decision-making**: Farmers and analysts can identify emerging threats, seasonal trends, or anomalies faster because they can visually slice the data in three orthogonal dimensions.
- **Innovation criteria**: Interactive 3D analytics go beyond basic bar/pie charts; they demonstrate novel ways to explore agricultural analytics and thus satisfy the requirement for advanced, exploratory visual tools.

## Features

1. **3D scatter plot** – crop vs severity vs date; point color encodes the crop.
2. **Heatmap** – counts of predictions for each disease/crop combination.
3. **3D trend analysis** – a temporal line showing how severity evolves over time by crop.
4. **Tooltips** – hover over any point to see:
   - Crop name
   - Disease
   - Severity score
   - Prediction date
   - Model confidence
5. **Data ingestion** – users can:
   - Upload a CSV file of new prediction records.
   - Manually enter individual records via a form.
   - Uploaded/entered data is appended to the database and triggers a dashboard refresh.
6. **Automatic refresh** – Streamlit reruns the script on any interaction (upload, form submission), ensuring visualizations are always current.

## Running the Dashboard

```bash
# install dependencies (run inside virtualenv)
pip install streamlit plotly pandas sqlalchemy

# start the app
tstreamlit run backend/streamlit_dashboard.py
```

The app will open in your browser. Sidebar controls manage data upload and manual entries; main panel shows the visualizations.

## Code Highlights

### Database query
```python
conn = sqlite3.connect(DB_PATH)
df = pd.read_sql_query("SELECT id, date, crop, disease, confidence, score, stage, ... FROM predictions", conn, parse_dates=["date"])
```

### Data preprocessing
```python
df["crop_cat"] = df["crop"].astype("category").cat.codes
```

### 3D visualization
```python
fig = px.scatter_3d(processed, x="crop_cat", y="score", z="date", color="crop", hover_data=[...])
```

### Upload and refresh
```python
uploaded = st.sidebar.file_uploader("Upload CSV to merge", type=["csv"])
if uploaded:
    new_data = pd.read_csv(uploaded, parse_dates=["date"])
    if st.sidebar.button("Merge uploaded data"):
        append_data(new_data)
        st.experimental_rerun()
```

### Tooltips
Plotly automatically shows the fields listed under `hover_data`. We include crop, disease, score, date and confidence to meet the requirement.

## Innovation and Decision-Making
3D, interactive explorations transform static logs into dynamic insights. Users can filter and rotate to discover relationships between crops, diseases and time; adopting this approach elevates the application beyond conventional dashboards and supports proactive agronomic decisions.

---

Feel free to adapt the code or integrate portions into a Flask app if preferred, though Streamlit delivers the quickest path to a standalone analytics dashboard.
