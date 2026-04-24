# 🏗️ System Architecture

Complete architecture overview of the AI Solar Panel Monitoring System.

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        End User / Browser                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Frontend (React + Vite)                         │
│                    localhost:5173                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    UI Components                           │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │ │
│  │  │ Upload Area  │  │ Image Preview│  │ Result Display   │ │ │
│  │  │ (Drag&Drop)  │  │   Component  │  │ (Status + Recs)  │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘ │ │
│  │                                                             │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │ │
│  │  │ LoadingSpinner│ │ StatusBadge  │  │ FaultTypeIcon    │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘ │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │               Styling & State Management                   │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │ │
│  │  │ Tailwind CSS │  │   React      │  │   Axios HTTP    │ │ │
│  │  │ (dark theme) │  │  (useState)  │  │   (API calls)   │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘ │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 │ POST /predict
                 │ multipart/form-data
                 │ [image file]
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Backend (FastAPI)                              │
│                  127.0.0.1:8000                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    API Endpoints                           │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │ │
│  │  │ POST /predict│  │ GET /health  │  │ GET /classes     │ │ │
│  │  │ (Single Img) │  │ (Health Chk) │  │ (Class List)     │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘ │ │
│  │                                                             │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │ │
│  │  │ POST /predict-batch                │ /docs (Swagger) │ │ │
│  │  │ (Multiple Imgs)      │             │ (API Docs)      │ │ │
│  │  └──────────────┘       └──────────────┘─────────────────┘ │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │             Request Processing Pipeline                   │ │
│  │                                                             │ │
│  │  1. Receive image file (JPG/PNG)                          │ │
│  │     ▼                                                       │ │
│  │  2. Validate file type and size                           │ │
│  │     ▼                                                       │ │
│  │  3. Convert to PIL Image (RGB)                            │ │
│  │     ▼                                                       │ │
│  │  4. Apply transforms (resize to 224×224)                  │ │
│  │     ▼                                                       │ │
│  │  5. Convert to tensor                                      │ │
│  │     ▼                                                       │ │
│  │  6. Load to device (GPU/CPU)                              │ │
│  │     ▼                                                       │ │
│  │  7. Send to model for inference                           │ │
│  │     ▼                                                       │ │
│  │  8. Get prediction + confidence                           │ │
│  │     ▼                                                       │ │
│  │  9. Return JSON response                                   │ │
│  │                                                             │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  Model Inference                           │ │
│  │  ┌──────────────────────────────────────────────────────┐  │ │
│  │  │  ResNet18 (Pretrained + Fine-tuned)                 │  │ │
│  │  │                                                      │  │ │
│  │  │  Input:  224×224×3 (RGB image)                      │  │ │
│  │  │  Layers: 4 residual blocks                          │  │ │
│  │  │  Output: 6 class probabilities                      │  │ │
│  │  │                                                      │  │ │
│  │  │  Device: GPU (CUDA) or CPU (auto-detected)          │  │ │
│  │  └──────────────────────────────────────────────────────┘  │ │
│  │                                                             │ │
│  │  Classes:                                                   │ │
│  │  ├─ Clean (0)                                              │ │
│  │  ├─ Dusty (1)                                              │ │
│  │  ├─ Bird-drop (2)                                          │ │
│  │  ├─ Snow-Covered (3)                                       │ │
│  │  ├─ Electrical-damage (4)                                  │ │
│  │  └─ Physical-Damage (5)                                    │ │
│  │                                                             │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 │ JSON Response
                 │ {
                 │   "prediction": "Clean",
                 │   "confidence": 0.9847,
                 │   "device": "cuda",
                 │   "all_predictions": {...}
                 │ }
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Frontend (Display Results)                      │
├─────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  1. Parse JSON response                                   │ │
│  │  2. Extract prediction and confidence                     │ │
│  │  3. Map to status color (green/yellow/red)               │ │
│  │  4. Display result card with:                             │ │
│  │     - Fault type icon                                      │ │
│  │     - Prediction name                                      │ │
│  │     - Status badge                                         │ │
│  │     - Confidence percentage                                │ │
│  │     - Action recommendations                               │ │
│  │  5. Update UI with animations                              │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Request Flow
```
User Selects Image
    ↓
Frontend validates file type
    ↓
Create FormData with image
    ↓
axios.post to /predict endpoint
    ↓
Show loading spinner
    ↓
Wait for response (typically <500ms)
```

### Backend Processing
```
Receive image file
    ↓
Validate (JPG/PNG only)
    ↓
Load with PIL
    ↓
Resize to 224×224
    ↓
Normalize (ImageNet normalization)
    ↓
Send to GPU/CPU
    ↓
Forward pass through ResNet18
    ↓
Get probabilities via softmax
    ↓
Extract top prediction and confidence
    ↓
Return JSON
```

### Response Flow
```
Parse response JSON
    ↓
Extract prediction, confidence, probabilities
    ↓
Map prediction to color and icon
    ↓
Generate status badge
    ↓
Create result card with recommendations
    ↓
Display with animations
    ↓
Allow user to analyze another image
```

## Technology Stack

### Frontend
```
React 18
├─ Component-based UI
├─ React Hooks (useState, useRef, useEffect)
└─ Functional components

Vite
├─ Lightning-fast build tool
├─ Hot module replacement (HMR)
└─ Optimized bundle

Tailwind CSS
├─ Utility-first CSS
├─ Dark theme configuration
├─ Glassmorphism effects
└─ Responsive design

Lucide React
├─ SVG icons library
├─ 20+ icons for different fault types
└─ Scalable vector graphics

Axios
├─ HTTP client library
├─ Promise-based
└─ Easy request/response handling
```

### Backend
```
FastAPI
├─ Modern Python web framework
├─ Automatic API documentation
├─ Async support
└─ Type hints & validation

Uvicorn
├─ ASGI server
├─ Async HTTP server
└─ Production-ready

PyTorch
├─ Deep learning framework
├─ GPU acceleration support
└─ Pre-trained models

Pillow (PIL)
├─ Image processing
├─ Format conversion
└─ Resizing & transforms

Python 3.10+
├─ Modern Python features
├─ Type hints support
└─ Performance improvements
```

## Deployment Architecture

### Development
```
Local Machine
├─ Frontend: http://localhost:5173
├─ Backend: http://127.0.0.1:8000
└─ Model: best_efficientnet_model.pth
```

### Production (Cloud)
```
CloudFlare/Reverse Proxy
    ↓
Nginx (Reverse Proxy & Load Balancer)
    ├─ HTTPS/SSL Termination
    ├─ Static file serving (Frontend)
    └─ API request routing
        ↓
    Backend Cluster
    ├─ Gunicorn + Uvicorn workers
    ├─ GPU instances (optional)
    ├─ Model caching
    └─ Logging/monitoring
        ↓
    CDN (Cloudflare, CloudFront)
    └─ Static assets (JS, CSS)
```

## Security Architecture

```
Frontend Security
├─ Input validation (file type, size)
├─ XSS prevention (React sanitization)
├─ HTTPS enforcement
└─ CORS policy compliance

Backend Security
├─ CORS headers validation
├─ File upload validation
├─ Request rate limiting (optional)
├─ Input sanitization
├─ Error handling (no sensitive data)
└─ HTTPS in production
```

## Performance Optimization

### Frontend
```
Optimization Techniques
├─ Code splitting (Vite)
├─ CSS minification (Tailwind)
├─ Image lazy loading
├─ Component memoization (React.memo)
└─ Debounced API calls

Performance Metrics
├─ First Contentful Paint (FCP): <1s
├─ Largest Contentful Paint (LCP): <2.5s
├─ Time to Interactive (TTI): <3.5s
└─ Cumulative Layout Shift (CLS): <0.1
```

### Backend
```
Optimization Techniques
├─ GPU inference (CUDA)
├─ Model caching in memory
├─ Batch processing support
├─ Connection pooling
└─ Response compression

Performance Metrics
├─ Average inference: 200-500ms (GPU)
├─ Average inference: 1-3s (CPU)
├─ API response: <50ms (JSON creation)
└─ Throughput: 10-100 req/sec per GPU
```

## Monitoring & Logging

```
Frontend Monitoring
├─ Browser console logs
├─ Network requests (DevTools)
├─ Error tracking (Sentry optional)
└─ User analytics (Google Analytics optional)

Backend Monitoring
├─ Server logs (stdout/stderr)
├─ Request logging (FastAPI)
├─ Error tracking (optional)
├─ Performance metrics
└─ GPU usage (NVIDIA-SMI)
```

## Scalability

### Horizontal Scaling
```
Multiple Backend Instances
├─ Load balancer (Nginx/HAProxy)
├─ Multiple GPU workers
├─ Message queue (optional, for batch jobs)
└─ Distributed caching (Redis optional)
```

### Vertical Scaling
```
Single Large Instance
├─ Bigger GPU (A100, H100)
├─ More CPU cores
├─ More RAM
└─ Higher memory bandwidth
```

## Database Architecture (Optional Future)

```
PostgreSQL Database (Optional)
├─ Store prediction history
├─ User accounts
├─ API usage statistics
└─ Model performance metrics

Redis Cache (Optional)
├─ Cache predictions
├─ Session storage
└─ Rate limiting
```

---

For more details, see:
- [Frontend README](./frontend/README.md)
- [Backend README](./backend/README.md)
- [Setup Guide](./SETUP_GUIDE.md)
