import streamlit as st
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
import json

# =========================
# PAGE CONFIG
# =========================
st.set_page_config(page_title="Solar Panel Fault Detection", layout="centered")

st.title("🔆 Solar Panel Fault Detection System")
st.write("Upload an image of a solar panel to detect its condition.")

# =========================
# LOAD CLASS NAMES
# =========================
with open("classes.json", "r") as f:
    classes = json.load(f)

# =========================
# LOAD MODEL
# =========================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

model = models.efficientnet_b0(weights=None)
model.classifier[1] = nn.Linear(model.classifier[1].in_features, len(classes))

model.load_state_dict(torch.load("best_efficientnet_model.pth", map_location=device))
model.to(device)
model.eval()

# =========================
# IMAGE TRANSFORM
# =========================
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# =========================
# IMAGE UPLOAD
# =========================
uploaded_file = st.file_uploader("📤 Upload Image", type=["jpg", "png", "jpeg"])

if uploaded_file is not None:
    img = Image.open(uploaded_file).convert("RGB")
    st.image(img, caption="Uploaded Image", use_column_width=True)

    # Transform image
    img_tensor = transform(img).unsqueeze(0).to(device)

    # Prediction
    with torch.no_grad():
        outputs = model(img_tensor)
        _, predicted = torch.max(outputs, 1)

    predicted_class = classes[predicted.item()]

    # =========================
    # RESULT
    # =========================
    st.subheader(f"🔍 Prediction: {predicted_class}")

    # =========================
    # SMART ACTION OUTPUT 🔥
    # =========================
    if predicted_class == "Dusty":
        st.warning("⚠️ Action: Clean the panel")

    elif predicted_class == "Bird-drop":
        st.warning("⚠️ Action: Remove bird droppings")

    elif predicted_class == "Electrical-damage":
        st.error("🚨 Action: Check electrical connections")

    elif predicted_class == "Physical-Damage":
        st.error("🚨 Action: Replace or repair panel")

    elif predicted_class == "Snow-Covered":
        st.warning("⚠️ Action: Remove snow")

    elif predicted_class == "Clean":
        st.success("✅ Panel is in good condition")