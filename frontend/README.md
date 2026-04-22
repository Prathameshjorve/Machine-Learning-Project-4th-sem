# 🌞 AI Solar Panel Monitoring System - React Frontend

A modern, futuristic React web application for solar panel fault detection powered by deep learning. Features a sleek glassmorphism UI with dark theme, real-time predictions, and interactive status indicators.

## ✨ Features

- **Modern Glassmorphism UI** - Frosted glass effect with blur and glow
- **Dark Theme** - Professional dark interface with gradient accents
- **Drag & Drop Upload** - Intuitive image upload with drag-and-drop support
- **Real-time Preview** - See uploaded image instantly
- **AI Predictions** - Integration with FastAPI backend for fault detection
- **Status Indicators**:
  - 🟢 Green = Clean (Optimal condition)
  - 🟡 Yellow = Warning (Dusty, Bird-drop, Snow-Covered)
  - 🔴 Red = Critical (Electrical or Physical damage)
- **Animated Loading Spinner** - Beautiful spinning animation during analysis
- **Fault-specific Icons** - Visual indicators for each fault type
- **Action Recommendations** - Detailed guidance based on detection results
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Smooth Animations** - Hover effects, transitions, and micro-interactions

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful SVG icons
- **Axios** - HTTP client for API requests
- **PostCSS** - CSS processing
- **Autoprefixer** - Browser compatibility

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Python backend running at `http://127.0.0.1:8000`

## 🚀 Installation & Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 3. Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` folder.

### 4. Preview Production Build

```bash
npm run preview
```

## ⚙️ Backend Integration

The frontend expects a FastAPI backend running on `http://127.0.0.1:8000` with the following endpoint:

### POST /predict

**Request:**
```
Content-Type: multipart/form-data

Body:
- file: image file (JPG, PNG)
```

**Response:**
```json
{
  "prediction": "Clean"
}
```

**Supported Predictions:**
- `Clean`
- `Dusty`
- `Bird-drop`
- `Snow-Covered`
- `Electrical-damage`
- `Physical-Damage`

### Example Backend (FastAPI)

```python
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import torch
import json

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model and classes
model = load_your_model()
with open("classes.json") as f:
    classes = json.load(f)

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # Read and process image
    image = Image.open(file.file)
    # Run prediction
    prediction = model.predict(image)
    return {"prediction": classes[prediction]}
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── LoadingSpinner.jsx      # Animated loading spinner
│   │   ├── FaultTypeIcon.jsx       # Dynamic fault type icons
│   │   └── StatusBadge.jsx         # Status indicator badge
│   ├── App.jsx                     # Main application component
│   ├── main.jsx                    # React entry point
│   └── index.css                   # Global styles & Tailwind
├── index.html                      # HTML entry point
├── package.json                    # Dependencies
├── vite.config.js                  # Vite configuration
├── tailwind.config.js              # Tailwind CSS config
├── postcss.config.js               # PostCSS config
└── README.md                       # This file
```

## 🎨 Customization

### Change API Endpoint

Edit the API URL in [App.jsx](src/App.jsx):

```javascript
const response = await axios.post('http://YOUR_SERVER:PORT/predict', ...)
```

### Modify Color Scheme

Update the color mappings in [App.jsx](src/App.jsx):

```javascript
const faultTypeColors = {
  'Clean': 'green',
  'Dusty': 'yellow',
  // ... etc
};
```

### Add More Fault Types

1. Update `faultTypeColors` and `faultTypeDescriptions` in App.jsx
2. Add icon mapping in [FaultTypeIcon.jsx](src/components/FaultTypeIcon.jsx)
3. Backend must return matching prediction labels

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Update App.jsx to use:

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
```

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## 🐛 Troubleshooting

### CORS Error
Ensure your backend has CORS enabled for `http://localhost:5173`

### Image not uploading
- Check file size (recommended: < 10MB)
- Verify file format (JPG, PNG only)
- Check browser console for errors

### Prediction not returning
- Verify backend is running on http://127.0.0.1:8000
- Check FastAPI logs for errors
- Ensure response format matches expected JSON

### Styling issues
Clear cache and rebuild:
```bash
rm -rf node_modules dist
npm install
npm run build
```

## 🚢 Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Drag dist/ folder to Netlify
```

### Docker

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 📝 License

This project is part of a Machine Learning course. Use for educational purposes.

## 🤝 Support

For issues or questions, check:
- Browser console for errors (F12)
- Backend logs for API issues
- Ensure backend is running and accessible

---

Made with ❤️ for Solar Energy Monitoring
