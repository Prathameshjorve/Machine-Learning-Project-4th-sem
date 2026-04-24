# 🚀 Solar Panel Fault Detection API - FastAPI Backend

High-performance REST API for solar panel fault detection using deep learning. Built with FastAPI, PyTorch, and optimized for production use.

## ✨ Features

- **Fast Predictions** - GPU-accelerated inference with PyTorch
- **CORS Enabled** - Ready for frontend integration
- **Batch Processing** - Process multiple images in one request
- **Comprehensive Docs** - Auto-generated Swagger UI documentation
- **Health Checks** - Built-in monitoring and diagnostics
- **Error Handling** - Detailed error messages and validation
- **Production Ready** - ASGI server with hot reload in development

## 🛠️ Tech Stack

- **FastAPI** - Modern Python web framework
- **PyTorch** - Deep learning inference
- **Uvicorn** - ASGI server
- **Pillow** - Image processing
- **ResNet18** - Neural network architecture

## 📋 Prerequisites

- Python 3.10+
- CUDA 11.8+ (optional, for GPU acceleration)
- pip or conda

## 🚀 Installation & Setup

### 1. Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Ensure Model Files Exist

Required files in the project root:
- `best_efficientnet_model.pth` - Trained model weights
- `classes.json` - Class definitions
- `classes.json` format:
```json
{
  "0": "Clean",
  "1": "Dusty",
  "2": "Bird-drop",
  "3": "Snow-Covered",
  "4": "Electrical-damage",
  "5": "Physical-Damage"
}
```

### 4. Run Server

```bash
python api.py
```

Or with more control:

```bash
uvicorn api:app --host 127.0.0.1 --port 8000 --reload
```

The API will be available at **http://127.0.0.1:8000**

## 📚 API Endpoints

### 1. Health Check

**GET** `/health`

Check if API is running and model is loaded.

```bash
curl http://127.0.0.1:8000/health
```

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda",
  "classes": [
    "Clean",
    "Dusty",
    "Bird-drop",
    "Snow-Covered",
    "Electrical-damage",
    "Physical-Damage"
  ]
}
```

### 2. Single Image Prediction

**POST** `/predict`

Predict fault type for a single image.

```bash
curl -X POST -F "file=@panel.jpg" http://127.0.0.1:8000/predict
```

**Request:**
- Content-Type: multipart/form-data
- Body: image file (JPG, PNG)

**Response:**
```json
{
  "prediction": "Clean",
  "confidence": 0.9847,
  "device": "cuda",
  "all_predictions": {
    "Clean": 0.9847,
    "Dusty": 0.0089,
    "Bird-drop": 0.0038,
    "Snow-Covered": 0.0018,
    "Electrical-damage": 0.0005,
    "Physical-Damage": 0.0003
  }
}
```

### 3. Batch Predictions

**POST** `/predict-batch`

Process multiple images at once.

```bash
curl -X POST \
  -F "files=@image1.jpg" \
  -F "files=@image2.jpg" \
  -F "files=@image3.png" \
  http://127.0.0.1:8000/predict-batch
```

**Response:**
```json
[
  {
    "filename": "image1.jpg",
    "prediction": "Clean",
    "confidence": 0.9847
  },
  {
    "filename": "image2.jpg",
    "prediction": "Dusty",
    "confidence": 0.8765
  },
  {
    "filename": "image3.png",
    "error": "Invalid file format"
  }
]
```

### 4. Get Classes

**GET** `/classes`

Get list of supported fault types.

```bash
curl http://127.0.0.1:8000/classes
```

**Response:**
```json
{
  "classes": [
    "Clean",
    "Dusty",
    "Bird-drop",
    "Snow-Covered",
    "Electrical-damage",
    "Physical-Damage"
  ]
}
```

### 5. API Info

**GET** `/`

Get API information and available endpoints.

```bash
curl http://127.0.0.1:8000/
```

## 📖 Interactive Documentation

FastAPI auto-generates documentation:

- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc

## 🔧 Configuration

### GPU Usage

The API automatically detects and uses GPU if available:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
```

**Check GPU availability:**
```bash
python -c "import torch; print(torch.cuda.is_available())"
```

### Custom Server Settings

Edit `api.py` startup section:

```python
if __name__ == "__main__":
    uvicorn.run(
        app,
        host="0.0.0.0",      # 0.0.0.0 for external access
        port=8000,           # Change port as needed
        reload=False,        # Disable reload in production
        log_level="info"
    )
```

### Environment Variables

Create `.env` file:

```env
MODEL_PATH=best_efficientnet_model.pth
CLASSES_PATH=classes.json
DEVICE=auto  # or 'cuda' or 'cpu'
```

## 🧪 Testing

### Test with cURL

```bash
# Health check
curl http://127.0.0.1:8000/health

# Single image
curl -X POST -F "file=@test_image.jpg" http://127.0.0.1:8000/predict

# Get classes
curl http://127.0.0.1:8000/classes
```

### Test with Python

```python
import requests

url = "http://127.0.0.1:8000/predict"
files = {"file": open("panel.jpg", "rb")}
response = requests.post(url, files=files)
print(response.json())
```

### Test with JavaScript/Node.js

```javascript
const formData = new FormData();
formData.append('file', imageFile);

const response = await fetch('http://127.0.0.1:8000/predict', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(data.prediction);
```

## 📊 Performance Optimization

### Enable GPU

Ensure PyTorch is installed with CUDA support:

```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

### Batch Processing

Use `/predict-batch` for better throughput when processing multiple images.

### Caching

For frequent predictions, consider adding Redis caching:

```python
from functools import lru_cache

@lru_cache(maxsize=1000)
def get_prediction(image_hash):
    # Cached prediction
    pass
```

## 🚢 Deployment

### Docker

**Dockerfile:**
```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Build & Run:**
```bash
docker build -t solar-api .
docker run -p 8000:8000 solar-api
```

### Gunicorn + Uvicorn (Production)

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker api:app
```

### Heroku

```bash
heroku login
heroku create solar-panel-api
git push heroku main
```

### AWS Lambda

Use `mangum` wrapper:
```python
from mangum import Mangum
handler = Mangum(app)
```

## 🐛 Troubleshooting

### Model not found
- Ensure `best_efficientnet_model.pth` is in the project root
- Check file permissions
- Verify model architecture matches ResNet18

### CUDA out of memory
- Reduce batch size
- Use CPU instead: `device = "cpu"`
- Clear GPU cache: `torch.cuda.empty_cache()`

### Slow predictions
- Enable GPU if available
- Use batch processing for multiple images
- Consider quantization for faster inference

### CORS errors
- API has CORS enabled by default
- Verify frontend URL in `allow_origins`
- Check browser console for specific errors

## 📝 Logging

View server logs for debugging:

```bash
# Verbose logging
python api.py  # Shows all logs

# Quiet mode
uvicorn api:app --log-level warning
```

## 🔐 Security (Production)

### Enable HTTPS

```python
from fastapi.middleware.trustedhost import TrustedHostMiddleware

app.add_middleware(TrustedHostMiddleware, allowed_hosts=["yourdomain.com"])
```

### Rate Limiting

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
```

### Authentication

```python
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer

security = HTTPBearer()

@app.post("/predict")
async def predict(file: UploadFile, credentials: HTTPAuthCredentials = Depends(security)):
    # Verify token
    pass
```

## 📞 Support

For issues:
1. Check `/health` endpoint
2. Review server logs
3. Verify model files exist
4. Test with Swagger UI at `/docs`
5. Ensure frontend is connecting to correct URL

## 📄 License

Educational use only. Ensure compliance with PyTorch and model licenses.

---

Made with ❤️ for Solar Energy Monitoring
