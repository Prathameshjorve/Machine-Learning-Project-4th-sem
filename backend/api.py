from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms, models, datasets
import json
import io
import os
import uvicorn

# =========================
# INITIALIZE APP
# =========================
app = FastAPI(
    title="Solar Panel Fault Detection API",
    description="Advanced solar panel fault detection powered by deep learning",
    version="1.0.0"
)

# =========================
# CORS CONFIGURATION
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# GLOBAL VARIABLES
# =========================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = None
classes = None
transform = None

# =========================
# LOAD MODEL & CONFIG
# =========================
def load_model():
    global model, classes, transform
    
    # Load classes (from parent directory)
    classes_path = os.path.join(os.path.dirname(__file__), "..", "classes.json")
    with open(classes_path, "r") as f:
        classes = json.load(f)
    
    # Create model
    model = models.resnet18()
    model.fc = nn.Linear(model.fc.in_features, len(classes))
    
    # Load weights (from parent directory)
    model_path = os.path.join(os.path.dirname(__file__), "..", "best_model.pth")
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.to(device)
    model.eval()
    
    # Define transforms
    # IMPORTANT: Keep inference transforms exactly aligned with training/test.
    # Training/test currently use Resize + ToTensor without normalization.
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor()
    ])

    # Validate class order against ImageFolder if dataset is available.
    dataset_root = os.path.join(os.path.dirname(__file__), "..", "Dataset", "Faulty_solar_panel")
    if os.path.isdir(dataset_root):
        dataset_classes = datasets.ImageFolder(root=dataset_root).classes
        if dataset_classes != classes:
            print("WARNING: classes.json order does not match dataset.classes")
            print(f"dataset.classes: {dataset_classes}")
            print(f"classes.json:    {classes}")
        else:
            print("Class order check passed: classes.json matches dataset.classes")
    
    print("✅ Model loaded successfully!")
    print(f"📍 Using device: {device}")
    print(f"🏷️  Classes: {classes}")

# =========================
# STARTUP EVENT
# =========================
@app.on_event("startup")
async def startup_event():
    load_model()

# =========================
# HEALTH CHECK
# =========================
@app.get("/health")
async def health_check():
    """Check if the API is running"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": str(device),
        "classes": classes
    }

# =========================
# PREDICT ENDPOINT
# =========================
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Predict solar panel fault type from image
    
    Args:
        file: Image file (JPG, PNG)
    
    Returns:
        {
            "prediction": "fault_type",
            "confidence": 0.95,
            "device": "cuda/cpu"
        }
    """
    try:
        # Validate file type
        if file.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid file type. Only JPG and PNG allowed."
            )
        
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        
        # Transform image
        img_tensor = transform(image).unsqueeze(0).to(device)
        print(f"Debug image tensor shape: {tuple(img_tensor.shape)}")
        
        # Make prediction
        with torch.no_grad():
            outputs = model(img_tensor)
            probabilities = torch.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
        
        predicted_class = classes[predicted.item()]
        predicted_index = predicted.item()
        confidence_score = confidence.item()
        raw_logits = outputs[0].detach().cpu().tolist()
        class_mapping = {i: classes[i] for i in range(len(classes))}

        print(f"Debug predicted index: {predicted_index}")
        print(f"Debug class mapping: {class_mapping}")
        
        return {
            "prediction": predicted_class,
            "confidence": round(confidence_score, 4),
            "predicted_index": predicted_index,
            "class_mapping": class_mapping,
            "raw_logits": [round(x, 6) for x in raw_logits],
            "device": str(device),
            "all_predictions": {
                classes[i]: round(probabilities[0, i].item(), 4)
                for i in range(len(classes))
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )

# =========================
# BATCH PREDICT ENDPOINT
# =========================
@app.post("/predict-batch")
async def predict_batch(files: list[UploadFile] = File(...)):
    """
    Predict faults for multiple images
    
    Args:
        files: List of image files
    
    Returns:
        List of predictions
    """
    results = []
    
    for file in files:
        try:
            contents = await file.read()
            image = Image.open(io.BytesIO(contents)).convert("RGB")
            
            img_tensor = transform(image).unsqueeze(0).to(device)
            
            with torch.no_grad():
                outputs = model(img_tensor)
                probabilities = torch.softmax(outputs, dim=1)
                confidence, predicted = torch.max(probabilities, 1)
            
            results.append({
                "filename": file.filename,
                "prediction": classes[predicted.item()],
                "confidence": round(confidence.item(), 4)
            })
        
        except Exception as e:
            results.append({
                "filename": file.filename,
                "error": str(e)
            })
    
    return results

# =========================
# CLASSES ENDPOINT
# =========================
@app.get("/classes")
async def get_classes():
    """Get available fault classes"""
    return {"classes": classes}

# =========================
# ROOT ENDPOINT
# =========================
@app.get("/")
async def root():
    """API Information"""
    return {
        "name": "Solar Panel Fault Detection API",
        "version": "1.0.0",
        "endpoints": {
            "health": "GET /health",
            "predict": "POST /predict",
            "predict_batch": "POST /predict-batch",
            "classes": "GET /classes",
            "docs": "GET /docs",
            "redoc": "GET /redoc"
        }
    }

# =========================
# RUN APP
# =========================
if __name__ == "__main__":
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
        # `reload=True` requires an import string (e.g., "api:app").
        # Keep it disabled when running this file directly.
        reload=False,
        log_level="info"
    )
