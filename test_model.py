import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
import json

# =========================
# DEVICE
# =========================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# =========================
# LOAD CLASS NAMES
# =========================
with open("classes.json", "r") as f:
    classes = json.load(f)

# =========================
# LOAD MODEL
# =========================
model = models.resnet18()
model.fc = nn.Linear(model.fc.in_features, len(classes))

model.load_state_dict(torch.load("best_model.pth", map_location=device))
model = model.to(device)
model.eval()

# =========================
# IMAGE TRANSFORM
# =========================
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor()
])

# =========================
# LOAD IMAGE
# =========================
image_path = "test.jpg"   # 👈 change this to your image

img = Image.open(image_path).convert("RGB")
img = transform(img).unsqueeze(0).to(device)

# =========================
# PREDICTION
# =========================
with torch.no_grad():
    outputs = model(img)
    _, predicted = torch.max(outputs, 1)

predicted_class = classes[predicted.item()]

# =========================
# OUTPUT
# =========================
print(f"🔍 Prediction: {predicted_class}")

# =========================
# SMART MESSAGE (PROJECT LOGIC 🔥)
# =========================
if predicted_class == "Dusty":
    print("⚠️ Action: Clean the panel")

elif predicted_class == "Bird-drop":
    print("⚠️ Action: Remove bird droppings")

elif predicted_class == "Electrical-damage":
    print("🚨 Action: Check electrical connections")

elif predicted_class == "Physical-Damage":
    print("🚨 Action: Replace or repair panel")

elif predicted_class == "Snow-Covered":
    print("⚠️ Action: Remove snow from panel")

elif predicted_class == "Clean":
    print("✅ Panel is in good condition")