"""Streamlit-based analytics dashboard for crop-disease predictions.

Features:
- Connects to SQLite prediction database (`smart_uzhavan.db`).
- Loads and preprocesses data into a pandas DataFrame.
- 3D scatter plot (crop vs severity vs date) with hover tooltips.
- Heatmap of disease distribution.
- A simple 3D trend explorer.
- File uploader (CSV) and manual-entry form to append new rows.
- Automatic refresh when new data is added (Streamlit reruns).

Usage:
    pip install streamlit plotly pandas sqlalchemy
    streamlit run backend/streamlit_dashboard.py

The dashboard stores uploaded data back into the same SQLite file; make sure the app has write permission.
"""

import sqlite3
from pathlib import Path
import pandas as pd
import streamlit as st
import plotly.express as px
from datetime import datetime

# database location (relative to workspace root)
DB_PATH = Path(__file__).parent / "smart_uzhavan.db"

@st.cache_data(ttl=60)
def load_data() -> pd.DataFrame:
    """Query the predictions table and return a cleaned DataFrame."""
    conn = sqlite3.connect(DB_PATH)
    query = (
        "SELECT id, date, crop, disease, confidence, score, stage, "
        "medicine, how, user_id, img_url, metadata "
        "FROM predictions"
    )
    df = pd.read_sql_query(query, conn, parse_dates=["date"])  # make sure date is datetime
    conn.close()

    # ensure types
    df["crop"] = df["crop"].astype(str)
    df["disease"] = df["disease"].astype(str)
    df["score"] = pd.to_numeric(df["score"], errors="coerce")
    df["confidence"] = pd.to_numeric(df["confidence"], errors="coerce")
    return df


def append_data(new_df: pd.DataFrame):
    """Append rows in new_df to the sqlite database.
    Assumes new_df has the same columns as the query above (except id).
    """
    conn = sqlite3.connect(DB_PATH)
    new_df.to_sql("predictions", conn, if_exists="append", index=False)
    conn.commit()
    conn.close()
    # invalidate cache so charts will rerun with fresh data
    load_data.clear()


def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    """Add helper columns for visualization."""
    out = df.copy()
    # crop as category number for scatter axes
    out["crop_cat"] = out["crop"].astype("category").cat.codes
    return out


# ---------------------------------------------------------------------------
# Sidebar controls
# ---------------------------------------------------------------------------
st.title("🌾 Crop Disease Prediction Analytics")

st.sidebar.header("Data management")

# load current dataset
data = load_data()
st.sidebar.markdown(f"**Rows in DB:** {len(data):,}")

# upload CSV
uploaded = st.sidebar.file_uploader("Upload CSV to merge", type=["csv"])
if uploaded is not None:
    try:
        new_data = pd.read_csv(uploaded, parse_dates=["date"])
        st.sidebar.write("Preview of uploaded file:")
        st.sidebar.dataframe(new_data.head())
        if st.sidebar.button("Merge uploaded data"):
            append_data(new_data)
            st.sidebar.success("Data merged. Reloading...")
            st.experimental_rerun()
    except Exception as e:
        st.sidebar.error(f"Failed to read CSV: {e}")

# manual entry form
with st.sidebar.expander("Add a record manually"):
    with st.form("manual_entry"):
        crop = st.text_input("Crop")
        disease = st.text_input("Disease")
        date = st.date_input("Date", datetime.today())
        score = st.number_input("Severity (score)", min_value=0.0, max_value=1.0, step=0.01)
        confidence = st.number_input("Confidence", min_value=0.0, max_value=1.0, step=0.01)
        stage = st.text_input("Growth stage")
        medicine = st.text_input("Recommended medicine")
        how = st.text_input("Application instructions")
        user_id = st.text_input("User ID (optional)")
        submitted = st.form_submit_button("Add record")
        if submitted:
            row = {
                "date": pd.to_datetime(date),
                "crop": crop,
                "disease": disease,
                "score": score,
                "confidence": confidence,
                "stage": stage,
                "medicine": medicine,
                "how": how,
                "user_id": user_id,
                # extras left blank
                "img_url": "",
                "metadata": "",
            }
            append_data(pd.DataFrame([row]))
            st.success("Record inserted. Reloading...")
            st.experimental_rerun()

# ---------------------------------------------------------------------------
# Visualizations
# ---------------------------------------------------------------------------
if data.empty:
    st.warning("No data available to plot.")
    st.stop()

processed = preprocess(data)

st.header("3D Scatter: Crop vs Severity vs Date")
fig1 = px.scatter_3d(
    processed,
    x="crop_cat",
    y="score",
    z="date",
    color="crop",
    hover_data=["crop", "disease", "score", "date", "confidence"],
    labels={"crop_cat": "Crop (encoded)", "score": "Severity (score)"},
    title="Crop × Severity × Date",
)
# show tick labels for crop categories
fig1.update_layout(scene=dict(xaxis=dict(tickmode="array", tickvals=processed["crop_cat"].unique(), ticktext=processed["crop"].astype("category").cat.categories)))
st.plotly_chart(fig1, use_container_width=True)

st.header("Heatmap of disease distribution")
# pivot table: diseases vs crops, count
pivot = (
    data.groupby(["disease", "crop"]).size().unstack(fill_value=0)
)
fig2 = px.imshow(
    pivot,
    labels={"x": "Crop", "y": "Disease", "color": "Count"},
    title="Number of Predictions per Disease/Crop",
)
st.plotly_chart(fig2, use_container_width=True)

st.header("Trend analysis (3D)")
# simple line in 3d with date on y, score on z; crop on x via category
fig3 = px.line_3d(
    processed.sort_values("date"),
    x="crop_cat",
    y="date",
    z="score",
    color="crop",
    hover_data=["crop", "disease", "score", "date", "confidence"],
    title="Temporal progression of severity by crop",
)
fig3.update_layout(scene=dict(xaxis=dict(tickmode="array", tickvals=processed["crop_cat"].unique(), ticktext=processed["crop"].astype("category").cat.categories)))
st.plotly_chart(fig3, use_container_width=True)

st.markdown("---")
st.markdown(
    "*Hover over any point in the plots to see detailed information such as crop name, disease, severity score, date, and model confidence.*"
)
