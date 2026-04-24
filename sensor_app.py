import streamlit as st
import joblib

# =========================
# 1. Load Model
# =========================
model = joblib.load("sensor_model.pkl")

st.set_page_config(page_title="Solar Fault Detection", layout="wide")

# =========================
# 2. Title
# =========================
st.title("☀️ Solar Panel Fault Detection System")

st.markdown("Enter sensor values to check panel condition")

# =========================
# 3. Sidebar Input (Corner Box ✅)
# =========================
st.sidebar.header("⚙️ Input Parameters")

temperature = st.sidebar.slider("Temperature (°C)", 20.0, 50.0, 30.0)
irradiance = st.sidebar.slider("Solar Irradiance", 300.0, 1000.0, 600.0)
yield_power = st.sidebar.slider("Total Yield", 100.0, 1000.0, 700.0)

# =========================
# 4. Predict Button
# =========================
if st.sidebar.button("🔍 Check Status"):

    # Model Prediction
    prediction = model.predict([[temperature, irradiance, yield_power]])

    st.subheader("📊 Prediction Result")

    if prediction[0] == 1:
        st.error("⚠️ Fault Detected in Solar Panel")
        st.write("Possible Issue: Low output despite good conditions")
    else:
        st.success("✅ Solar Panel is Working Normally")

# =========================
# 5. Show Input Values
# =========================
st.markdown("### 📌 Current Inputs")
st.write(f"Temperature: {temperature} °C")
st.write(f"Irradiance: {irradiance}")
st.write(f"Total Yield: {yield_power}")