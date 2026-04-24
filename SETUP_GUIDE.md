# 🌞 Solar Panel Fault Detection System - Complete Setup Guide

Complete guide to set up and run the entire AI Solar Panel Monitoring System (frontend + backend).

## 📁 Project Structure

```
d:\Course Project Sem 4\ML\
├── app.py (existing Streamlit app)
├── train_model.py
├── test_model.py
├── best_efficientnet_model.pth (trained model)
├── solar_model.pth
├── classes.json (class definitions)
├── Dataset/
│   └── Faulty_solar_panel/
├── frontend/ (NEW - React app)
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── ...
└── backend/ (NEW - FastAPI server)
    ├── api.py
    ├── requirements.txt
    └── README.md
```

## 🚀 Quick Start (5 minutes)

### Step 1: Backend Setup

**Open PowerShell in backend folder:**

```powershell
cd "d:\Course Project Sem 4\ML\backend"

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

**Run backend server:**

```powershell
python api.py
```

Expected output:
```
✅ Model loaded successfully!
📍 Using device: cuda
🏷️  Classes: ['Clean', 'Dusty', ...]
INFO:     Started server process
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Step 2: Frontend Setup

**Open NEW PowerShell in frontend folder:**

```powershell
cd "d:\Course Project Sem 4\ML\frontend"

# Install dependencies
npm install

# Start development server
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 3: Open Web App

Open browser and go to:
```
http://localhost:5173
```

🎉 **You're done! The app is ready to use.**

## ✅ Verification Checklist

Before using the app, verify everything is working:

### Backend Check

Open new PowerShell:

```powershell
# Check if backend is running
curl http://127.0.0.1:8000/health
```

Should return:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cuda",
  "classes": [...]
}
```

### Frontend Check

- App loads at http://localhost:5173
- No console errors (F12)
- Drag-and-drop area visible
- UI is responsive

### Complete Integration Test

1. Upload an image in the web app
2. Should see preview
3. Spinner should animate
4. Should get prediction result with status badge
5. Action recommendations should display

## 📋 Detailed Setup Instructions

### Backend Setup (Detailed)

#### Prerequisites Check

```powershell
# Check Python version (need 3.10+)
python --version

# Check pip
pip --version

# Check if CUDA available
python -c "import torch; print(torch.cuda.is_available())"
```

#### Environment Setup

```powershell
cd "d:\Course Project Sem 4\ML\backend"

# Create virtual environment
python -m venv venv

# Activate (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Activate (Windows CMD)
venv\Scripts\activate.bat

# Activate (macOS/Linux)
source venv/bin/activate
```

#### Install Dependencies

```powershell
pip install -r requirements.txt

# Verify installation
pip list
```

#### Verify Model Files

```powershell
cd "d:\Course Project Sem 4\ML"

# Check if these exist:
# - best_efficientnet_model.pth (should exist)
# - classes.json (should exist)

# If classes.json is missing, create it:
```

Create `classes.json`:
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

#### Run Backend

```powershell
python api.py

# Or with more verbose output:
python -u api.py
```

**Common Backend Issues:**

| Issue | Solution |
|-------|----------|
| `ModuleNotFoundError: No module named 'fastapi'` | Run `pip install -r requirements.txt` |
| `FileNotFoundError: best_efficientnet_model.pth` | Ensure file exists in project root |
| `Port 8000 already in use` | Kill process: `lsof -ti:8000 \| xargs kill -9` |
| `CUDA out of memory` | Add to api.py: `torch.cuda.empty_cache()` |

---

### Frontend Setup (Detailed)

#### Prerequisites Check

```powershell
# Check Node version (need 16+)
node --version

# Check npm
npm --version
```

#### Install Dependencies

```powershell
cd "d:\Course Project Sem 4\ML\frontend"

# Install all packages
npm install

# Verify (should see react, tailwindcss, etc.)
npm list
```

#### Development Server

```powershell
# Start dev server with hot reload
npm run dev

# The app will open at http://localhost:5173
```

**First time setup:** Might take 1-2 minutes to compile Tailwind CSS.

#### Build for Production

```powershell
# Create optimized build
npm run build

# Preview production build
npm run preview
```

**Common Frontend Issues:**

| Issue | Solution |
|-------|----------|
| `command not found: npm` | Install Node.js from nodejs.org |
| `EACCES: permission denied` | Run: `npm install --global` |
| `Tailwind not working` | Delete `node_modules`, run `npm install` |
| `Port 5173 already in use` | Kill process or specify different port |

---

## 🧪 Testing

### Test Backend API

#### Using Swagger UI

Open browser:
```
http://127.0.0.1:8000/docs
```

- Try uploading an image
- See all endpoints and responses
- Interactive testing

#### Using PowerShell

```powershell
# Test health
$response = Invoke-WebRequest -Uri "http://127.0.0.1:8000/health"
$response.Content | ConvertFrom-Json

# Test prediction (requires test image)
$form = @{
    file = Get-Item "test_image.jpg"
}
$response = Invoke-WebRequest -Uri "http://127.0.0.1:8000/predict" -Form $form
$response.Content | ConvertFrom-Json
```

#### Using Python

```python
import requests

# Test health
response = requests.get("http://127.0.0.1:8000/health")
print(response.json())

# Test prediction
files = {"file": open("test_image.jpg", "rb")}
response = requests.post("http://127.0.0.1:8000/predict", files=files)
print(response.json())
```

### Test Frontend

1. **Drag & Drop**
   - Drag image onto upload area
   - Should show preview

2. **Image Upload**
   - Click upload area
   - Select image file
   - Should show preview

3. **Prediction**
   - Click "Analyze" button
   - Loading spinner should appear
   - Result should display with status badge

4. **Responsiveness**
   - Resize browser window
   - Layout should adapt
   - Mobile view should work

## 🔄 Development Workflow

### Make Changes to Backend

1. Edit `backend/api.py`
2. Server reloads automatically (hot reload enabled)
3. Test changes at http://127.0.0.1:8000/docs

### Make Changes to Frontend

1. Edit files in `frontend/src/`
2. Browser auto-refreshes
3. See changes immediately

### Add Dependencies

**Backend:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install package-name
pip freeze > requirements.txt
```

**Frontend:**
```powershell
cd frontend
npm install package-name
```

## 🚀 Production Deployment

### Deploy Backend to Heroku

```powershell
cd backend
heroku login
heroku create solar-panel-api
git push heroku main
```

Update frontend API URL in `src/App.jsx`:
```javascript
const API_URL = "https://solar-panel-api.herokuapp.com";
```

### Deploy Frontend to Vercel

```powershell
cd frontend
npm install -g vercel
vercel
```

Follow prompts to deploy.

### Deploy Backend to AWS

1. Create EC2 instance
2. Install Python and dependencies
3. Run: `gunicorn -w 4 -k uvicorn.workers.UvicornWorker api:app`
4. Set up nginx reverse proxy

### Deploy Both with Docker

See [Docker Setup Guide](./DOCKER.md)

## 📊 Monitor & Debug

### Backend Monitoring

```powershell
# Watch logs in real-time
tail -f backend/logs.txt

# Check GPU usage
nvidia-smi

# Monitor CPU/Memory
Get-Process python | Measure-Object -Property WS -Sum
```

### Frontend Debugging

Open browser F12:
- **Console** - JavaScript errors
- **Network** - API requests/responses
- **Elements** - DOM inspection
- **Performance** - Load times

### Common Issues

#### CORS Error
**Error:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution:** Backend has CORS enabled. Verify:
1. Backend is running
2. Frontend uses correct URL: `http://127.0.0.1:8000`
3. Clear browser cache (Ctrl+Shift+Del)

#### API Not Found
**Error:** `Failed to get prediction. Make sure the server is running on http://127.0.0.1:8000`

**Solution:**
1. Check backend is running: `curl http://127.0.0.1:8000/health`
2. Check firewall isn't blocking port 8000
3. Verify API URL in App.jsx

#### Model Not Loading
**Error:** `FileNotFoundError: best_efficientnet_model.pth`

**Solution:**
1. Ensure `best_efficientnet_model.pth` exists in project root
2. Check file isn't corrupted: `python -c "import torch; torch.load('best_efficientnet_model.pth')"`

#### Out of Memory
**Error:** `RuntimeError: CUDA out of memory`

**Solution:**
- Use CPU instead: Edit api.py, set `device = "cpu"`
- Upgrade GPU or use cloud GPU service

## 📞 Support Resources

### Useful Links

- FastAPI Docs: https://fastapi.tiangolo.com/
- React Docs: https://react.dev/
- Tailwind CSS: https://tailwindcss.com/
- PyTorch Docs: https://pytorch.org/docs/

### Quick Reference

```powershell
# Backend commands
.\venv\Scripts\Activate.ps1              # Activate venv
python api.py                            # Run server
curl http://127.0.0.1:8000/health       # Check health
deactivate                               # Deactivate venv

# Frontend commands
npm install                              # Install dependencies
npm run dev                              # Development server
npm run build                            # Production build
npm run preview                          # Preview build
```

## ✨ Next Steps

After setup, consider:

1. **Customize UI** - Edit colors, logos, text
2. **Add Features** - More predictions, batch processing, export results
3. **Deploy** - Push to production servers
4. **Optimize** - Model quantization, caching, CDN
5. **Monitor** - Add logging, analytics, error tracking

---

## 🎯 Troubleshooting Checklist

Before seeking help, verify:

- [ ] Backend running: `curl http://127.0.0.1:8000/health` returns 200
- [ ] Frontend running: Browser shows UI at localhost:5173
- [ ] best_efficientnet_model.pth exists in project root
- [ ] classes.json exists with 6 classes
- [ ] Python 3.10+ installed
- [ ] Node.js 16+ installed
- [ ] No firewall blocking ports 8000 and 5173
- [ ] Virtual environment activated for backend
- [ ] All npm packages installed for frontend
- [ ] Browser console shows no critical errors

---

**Questions?** Check README files in `frontend/` and `backend/` folders.

Happy Solar Panel Monitoring! 🌞
