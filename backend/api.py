from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import joblib
import torch
import torch.nn as nn
from torchvision import transforms, models, datasets
from pydantic import AliasChoices, BaseModel, ConfigDict, Field
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from datetime import datetime, timezone
from threading import Lock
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
sensor_model = None
sensor_feature_order = ["temperature", "irradiance", "yield"]
sensor_model_input_feature_order = ["temperature", "solar_irradiance", "total_yield"]
scheduler = None
auto_capture_lock = Lock()
auto_capture_state = {
    "last_auto_check": None,
    "last_result": None,
    "last_error": None
}
AUTO_CAPTURE_INTERVAL_HOURS = 12
AUTO_CAPTURE_LOG_PATH = os.path.join(os.path.dirname(__file__), "..", "auto_capture_log.jsonl")


class SensorRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    temperature: float
    irradiance: float = Field(
        alias="irradiance",
        validation_alias=AliasChoices("irradiance", "solar_irradiance"),
        serialization_alias="irradiance"
    )
    yield_value: float = Field(
        alias="yield",
        validation_alias=AliasChoices("yield", "total_yield"),
        serialization_alias="yield"
    )

# =========================
# LOAD MODEL & CONFIG
# =========================
def load_model():
    global model, classes, transform
    
    # Load classes (from parent directory)
    classes_path = os.path.join(os.path.dirname(__file__), "..", "classes.json")
    with open(classes_path, "r") as f:
        classes = json.load(f)
    
    # Create EfficientNet-B0 model to match best_efficientnet_model.pth
    model = models.efficientnet_b0(weights=None)
    model.classifier[1] = nn.Linear(model.classifier[1].in_features, len(classes))
    
    model_path = os.path.join(os.path.dirname(__file__), "..", "best_efficientnet_model.pth")
    if not os.path.exists(model_path):
        raise RuntimeError("best_efficientnet_model.pth not found. Ensure the trained image model file exists.")

    model.load_state_dict(torch.load(model_path, map_location=device))

    model.to(device)
    model.eval()
    
    # Define transforms for EfficientNet (ImageNet normalization)
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    # Validate class order against ImageFolder if dataset is available.
    dataset_root = os.path.join(os.path.dirname(__file__), "..", "Dataset", "Faulty_solar_panel")
    if os.path.isdir(dataset_root):
        dataset_classes = datasets.ImageFolder(root=dataset_root).classes
        if dataset_classes != classes:
            print("❌ classes.json order does not match dataset.classes")
            print(f"dataset.classes: {dataset_classes}")
            print(f"classes.json:    {classes}")
            raise RuntimeError("Class mapping mismatch detected. Update classes.json to match dataset class order.")
        else:
            print("Class order check passed: classes.json matches dataset.classes")
    
    print("✅ Model loaded successfully!")
    print(f"📦 Model file: {os.path.basename(model_path)}")
    print(f"📍 Using device: {device}")
    print(f"🏷️  Classes: {classes}")


def load_sensor_model():
    global sensor_model

    sensor_model_path = os.path.join(os.path.dirname(__file__), "..", "sensor_model.pkl")
    sensor_model = joblib.load(sensor_model_path)
    print("✅ Sensor model loaded successfully!")
    print(f"📍 Sensor API feature order: {sensor_feature_order}")
    print(f"📍 Sensor model feature order: {sensor_model_input_feature_order}")


def infer_image_prediction(image: Image.Image):
    """Run image model inference using the same preprocessing as /predict."""
    img_tensor = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        outputs = model(img_tensor)
        probabilities = torch.softmax(outputs, dim=1)
        confidence, predicted = torch.max(probabilities, 1)

    predicted_class = classes[predicted.item()]
    predicted_index = predicted.item()
    confidence_score = confidence.item()
    raw_logits = outputs[0].detach().cpu().tolist()
    class_mapping = {i: classes[i] for i in range(len(classes))}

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


def create_mock_auto_capture_image() -> Image.Image:
    """Create a mock frame for scheduled checks when camera hardware is unavailable."""
    return Image.new("RGB", (224, 224), color=(120, 120, 120))


def append_auto_capture_log(entry: dict):
    os.makedirs(os.path.dirname(AUTO_CAPTURE_LOG_PATH), exist_ok=True)
    with open(AUTO_CAPTURE_LOG_PATH, "a", encoding="utf-8") as log_file:
        log_file.write(json.dumps(entry) + "\n")


def run_auto_capture_job(source: str = "scheduler"):
    """Execute one auto-capture prediction run and persist status/logs."""
    now_iso = datetime.now(timezone.utc).isoformat()

    with auto_capture_lock:
        try:
            if model is None or transform is None or classes is None:
                raise RuntimeError("Image model is not loaded")

            mock_image = create_mock_auto_capture_image()
            prediction_result = infer_image_prediction(mock_image)

            auto_capture_state["last_auto_check"] = now_iso
            auto_capture_state["last_result"] = prediction_result
            auto_capture_state["last_error"] = None

            append_auto_capture_log({
                "timestamp": now_iso,
                "source": source,
                "status": "success",
                "result": prediction_result
            })

            return {
                "timestamp": now_iso,
                "source": source,
                "status": "success",
                "result": prediction_result
            }
        except Exception as exc:
            error_message = str(exc)
            auto_capture_state["last_auto_check"] = now_iso
            auto_capture_state["last_error"] = error_message

            append_auto_capture_log({
                "timestamp": now_iso,
                "source": source,
                "status": "error",
                "error": error_message
            })

            raise


def start_auto_capture_scheduler():
    global scheduler

    if scheduler is not None:
        return

    scheduler = BackgroundScheduler(timezone="UTC")
    scheduler.add_job(
        lambda: run_auto_capture_job(source="scheduler"),
        IntervalTrigger(hours=AUTO_CAPTURE_INTERVAL_HOURS),
        id="auto_capture_job",
        replace_existing=True
    )
    scheduler.start()
    print(f"✅ Auto-capture scheduler started (every {AUTO_CAPTURE_INTERVAL_HOURS} hours)")


def stop_auto_capture_scheduler():
    global scheduler

    if scheduler is not None:
        scheduler.shutdown(wait=False)
        scheduler = None
        print("🛑 Auto-capture scheduler stopped")

# =========================
# STARTUP EVENT
# =========================
@app.on_event("startup")
async def startup_event():
    load_model()
    load_sensor_model()
    start_auto_capture_scheduler()


@app.on_event("shutdown")
async def shutdown_event():
    stop_auto_capture_scheduler()

# =========================
# HEALTH CHECK
# =========================
@app.get("/health")
async def health_check():
    """Check if the API is running"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "sensor_model_loaded": sensor_model is not None,
        "scheduler_running": scheduler.running if scheduler is not None else False,
        "device": str(device),
        "classes": classes
    }


# =========================
# SENSOR PREDICTION ENDPOINT
# =========================
@app.post("/predict-sensor")
async def predict_sensor(payload: SensorRequest):
    """
    Predict solar panel status from sensor values.

    Feature order must remain:
    [temperature, irradiance, yield]
    """
    try:
        if sensor_model is None:
            raise HTTPException(status_code=503, detail="Sensor model is not loaded")

        ordered_sensor_features = [payload.temperature, payload.irradiance, payload.yield_value]

        # The model was trained with [temperature, solar_irradiance, total_yield].
        # Keep API keys simple while preserving training feature order for inference.
        ordered_model_features = [[ordered_sensor_features[0], ordered_sensor_features[1], ordered_sensor_features[2]]]

        prediction = int(sensor_model.predict(ordered_model_features)[0])
        probability_values = sensor_model.predict_proba(ordered_model_features)[0]
        class_labels = list(sensor_model.classes_)
        predicted_position = class_labels.index(prediction)
        confidence = float(probability_values[predicted_position])

        fault_probability = None
        if 1 in class_labels:
            fault_probability = float(probability_values[class_labels.index(1)])

        return {
            "prediction": prediction,
            "label": "Fault Detected in Solar Panel" if prediction == 1 else "Solar Panel is Working Normally",
            "confidence": round(confidence, 4),
            "fault_probability": round(fault_probability, 4) if fault_probability is not None else None,
            "feature_order": sensor_feature_order,
            "model_feature_order": sensor_model_input_feature_order,
            "inputs": {
                "temperature": payload.temperature,
                "irradiance": payload.irradiance,
                "yield": payload.yield_value
            },
            "classes": [int(label) for label in class_labels]
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Sensor prediction error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Sensor prediction error: {str(e)}"
        )

# =========================
# PREDICT ENDPOINT
# =========================
@app.post("/predict")
async def predict(file: UploadFile = File(...), source: str = Form("upload_test")):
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
        normalized_source = (source or "upload_test").strip().lower()

        if normalized_source == "camera":
            print(
                f"Image received from camera: filename={file.filename}, "
                f"content_type={file.content_type}, bytes={len(contents)}"
            )
        else:
            print(
                f"Image received from upload/test: filename={file.filename}, "
                f"content_type={file.content_type}, bytes={len(contents)}"
            )

        image = Image.open(io.BytesIO(contents)).convert("RGB")

        prediction_result = infer_image_prediction(image)
        print(
            f"Prediction generated: source={normalized_source}, "
            f"prediction={prediction_result['prediction']}, "
            f"confidence={prediction_result['confidence']}"
        )

        return prediction_result
    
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
# AUTO CAPTURE ENDPOINTS
# =========================
@app.post("/auto-capture")
async def auto_capture():
    """Trigger one automatic image analysis run (mock frame source)."""
    try:
        return run_auto_capture_job(source="manual_endpoint")
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Auto-capture failed: {str(exc)}"
        )


@app.get("/auto-capture/status")
async def auto_capture_status():
    """Get latest auto-capture scheduler status and last check result."""
    return {
        "scheduler_running": scheduler.running if scheduler is not None else False,
        "interval_hours": AUTO_CAPTURE_INTERVAL_HOURS,
        "last_auto_check": auto_capture_state["last_auto_check"],
        "last_result": auto_capture_state["last_result"],
        "last_error": auto_capture_state["last_error"]
    }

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
            "predict_sensor": "POST /predict-sensor",
            "auto_capture": "POST /auto-capture",
            "auto_capture_status": "GET /auto-capture/status",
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
