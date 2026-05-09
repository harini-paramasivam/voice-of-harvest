import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
import random

BASE_DIR = r"C:\crop-disease-app\crop-disease-app\backend"
MODEL_OUT = os.path.join(BASE_DIR, "predictive_disease_model.pkl")
SCALER_OUT = os.path.join(BASE_DIR, "predictive_disease_scaler.pkl")
ENCODER_OUT = os.path.join(BASE_DIR, "predictive_disease_label_encoder.pkl")
CROP_ENCODER_OUT = os.path.join(BASE_DIR, "predictive_disease_crop_encoder.pkl")

# We will generate a synthetic dataset since a real one mapping these EXACT inputs to diseases isn't available
print("Generating synthetic dataset based on general agritech rules...")

# Rules for synthesis
# Fungal diseases love high humidity (> 80%) and moderate temp (20-30 C)
# Bacterial diseases love high temp (> 30 C) and high humidity (> 70%)
# Viral diseases are often carried by insects (promoted by dry spells 30-35 C, low rainfall)
# Nutritional deficiencies: driven by N, P, K, pH anomalies.

crops = ["Rice", "Tomato", "Potato", "Apple", "Maize"]
diseases = ["Healthy", "Fungal Infection (e.g. Blight/Blast/Rust)", "Bacterial Infection (e.g. Wilt/Blight)", "Viral Infection (e.g. Mosaic/Leaf Roll)", "Nutrient Deficiency (e.g. Yellowing)"]

data = []
for _ in range(5000):
    crop = random.choice(crops)
    temp = random.uniform(15.0, 40.0)
    humidity = random.uniform(30.0, 100.0)
    rainfall = random.uniform(0.0, 300.0)
    ph = random.uniform(4.0, 9.0)
    N = random.uniform(0.0, 140.0)
    P = random.uniform(0.0, 140.0)
    K = random.uniform(0.0, 140.0)
    
    # Simple rule-based generation to train the model
    disease = "Healthy"
    
    if humidity > 82.0 and temp > 22.0 and temp < 28.0 and rainfall > 100.0:
        disease = "Fungal Infection (e.g. Blight/Blast/Rust)"
    elif temp > 32.0 and humidity > 70.0:
        disease = "Bacterial Infection (e.g. Wilt/Blight)"
    elif temp > 30.0 and rainfall < 50.0 and humidity < 50.0:
        disease = "Viral Infection (e.g. Mosaic/Leaf Roll)"
    elif N < 20.0 or P < 20.0 or K < 20.0 or ph < 5.0 or ph > 8.0:
        disease = "Nutrient Deficiency (e.g. Yellowing)"
    else:
        # Occasionally healthy plants get randomly sick in border cases
        if random.random() < 0.1:
            disease = random.choice(diseases)
            
    data.append([N, P, K, temp, humidity, ph, rainfall, crop, disease])

df = pd.DataFrame(data, columns=["N", "P", "K", "temperature", "humidity", "ph", "rainfall", "crop", "label"])

print("Generated synthetic rows.")

crop_encoder = LabelEncoder()
df["crop_encoded"] = crop_encoder.fit_transform(df["crop"])

X = df[["N", "P", "K", "temperature", "humidity", "ph", "rainfall", "crop_encoded"]].values
y = df["label"].values

label_encoder = LabelEncoder()
y_encoded = label_encoder.fit_transform(y)

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y_encoded, test_size=0.2, random_state=42
)

print("Training RandomForestClassifier for Predictive Disease Forecasting...")
model = RandomForestClassifier(
    n_estimators=300,
    max_depth=15,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

print("Evaluating model...")
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)

print(f"\nAccuracy: {acc*100:.2f}%")

print("\nSaving model...")
joblib.dump(model, MODEL_OUT)
joblib.dump(scaler, SCALER_OUT)
joblib.dump(label_encoder, ENCODER_OUT)
joblib.dump(crop_encoder, CROP_ENCODER_OUT)

print("\nTraining complete!")
