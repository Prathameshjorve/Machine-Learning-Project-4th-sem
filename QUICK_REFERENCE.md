# 🚀 Quick Reference - Common Commands

## ⚡ Start Everything (Easiest)

### Windows PowerShell
```powershell
cd "d:\Course Project Sem 4\ML"
.\start.ps1
```
This starts both frontend and backend in separate windows.

---

## 🎯 Manual Start Commands

### Backend Only

**Windows PowerShell:**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python api.py
```

**macOS/Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python api.py
```

### Frontend Only

```powershell
cd frontend
npm install
npm run dev
```

---

## 🧪 Test Commands

### Health Check
```bash
curl http://127.0.0.1:8000/health
```

### Get Classes
```bash
curl http://127.0.0.1:8000/classes
```

### Test Prediction (PowerShell)
```powershell
$form = @{ file = Get-Item "test_image.jpg" }
$response = Invoke-WebRequest -Uri "http://127.0.0.1:8000/predict" -Form $form
$response.Content | ConvertFrom-Json
```

### Interactive API Docs
```
http://127.0.0.1:8000/docs
```

---

## 📦 Dependency Management

### Backend Dependencies

```powershell
# Add new package
cd backend
.\venv\Scripts\Activate.ps1
pip install package-name
pip freeze > requirements.txt

# Update all packages
pip install --upgrade -r requirements.txt

# Install specific version
pip install package-name==version-number
```

### Frontend Dependencies

```powershell
# Add new package
cd frontend
npm install package-name

# Install dev dependency
npm install -D package-name

# Update all packages
npm update
```

---

## 🔨 Build Commands

### Frontend Build

```powershell
cd frontend

# Development server (with hot reload)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

### Backend Build/Run

```powershell
cd backend
.\venv\Scripts\Activate.ps1

# Development server (with auto-reload)
python api.py

# Production server
gunicorn -w 4 -k uvicorn.workers.UvicornWorker api:app

# Specify port
python api.py --port 8000
```

---

## 🗑️ Cleanup Commands

### Clean Frontend

```powershell
cd frontend

# Remove node_modules
rm -r node_modules

# Remove dist
rm -r dist

# Reinstall
npm install
```

### Clean Backend

```powershell
cd backend

# Remove venv
rm -r venv

# Remove cache
rm -r __pycache__
rm -r *.pyc

# Recreate venv
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

---

## 📁 Navigation

```powershell
# Go to project root
cd "d:\Course Project Sem 4\ML"

# Go to backend
cd backend

# Go to frontend
cd frontend

# Go back
cd ..

# List files
ls
Get-ChildItem

# Show current directory
pwd
Get-Location
```

---

## 🚀 Deployment Quick Commands

### Heroku Backend

```bash
cd backend
heroku login
heroku create your-app-name
git push heroku main
```

### Vercel Frontend

```bash
cd frontend
npm install -g vercel
vercel
```

### Docker

```bash
# Build image
docker build -t solar-api .

# Run container
docker run -p 8000:8000 solar-api

# Docker compose
docker-compose up -d
docker-compose down
```

---

## 🔧 Configuration Quick Changes

### Change Backend Port

Edit `backend/api.py`:
```python
if __name__ == "__main__":
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=9000,  # Change this
        reload=True
    )
```

### Change Frontend API URL

Edit `frontend/src/App.jsx`:
```javascript
const API_URL = 'http://your-server:port';
```

### Change Frontend Port

Edit `frontend/vite.config.js`:
```javascript
server: {
  port: 3000,  // Change this
}
```

---

## 📊 Check System Status

### Backend Status
```bash
# Check if running
curl http://127.0.0.1:8000/health

# Check logs
uvicorn api:app --log-level debug

# Check GPU
nvidia-smi

# Check Python version
python --version

# Check pip packages
pip list
```

### Frontend Status
```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check installed packages
npm list
```

---

## 🔍 Debug Commands

### Frontend Debug (Browser)
```
Press F12 → Console tab
- Look for red errors
- Check Network tab for API calls
- Use Source tab to set breakpoints
```

### Backend Debug
```powershell
# Run with verbose logging
python api.py --log-level debug

# Check specific error
python -c "import torch; print(torch.cuda.is_available())"

# Test model loading
python -c "import torch; torch.load('best_efficientnet_model.pth')"
```

---

## 🆘 Emergency Commands

### Kill Process on Port 8000
```powershell
# Find process
netstat -ano | findstr :8000

# Kill process (replace PID)
taskkill /PID 1234 /F

# Or use this one-liner
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue).OwningProcess | Stop-Process -Force
```

### Kill Process on Port 5173
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue).OwningProcess | Stop-Process -Force
```

### Clear npm Cache
```bash
npm cache clean --force
```

### Reinstall Everything
```powershell
# Backend
cd backend
rm -r venv
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Frontend
cd frontend
rm -r node_modules dist
npm install
```

---

## 📝 Common Workflows

### Development Workflow
```powershell
# Terminal 1: Backend
cd backend
.\venv\Scripts\Activate.ps1
python api.py

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Optional - monitoring
# Watch GPU usage
nvidia-smi -l 1
```

### Testing Workflow
```powershell
# 1. Start servers
.\start.ps1

# 2. Test API
curl http://127.0.0.1:8000/health

# 3. Test frontend
# Open http://localhost:5173

# 4. Upload test image
# Check browser console for errors

# 5. Review backend logs
# Check prediction results
```

### Deployment Workflow
```powershell
# 1. Build frontend
cd frontend
npm run build

# 2. Build backend
cd backend
# (already built with Python)

# 3. Test production build
npm run preview

# 4. Deploy
# Use commands from Deployment section
```

---

## 🎯 Useful Links

```
Frontend (Dev):     http://localhost:5173
Backend (Dev):      http://127.0.0.1:8000
API Docs:          http://127.0.0.1:8000/docs
API ReDoc:         http://127.0.0.1:8000/redoc

Documentation:
- README.md         Main project overview
- SETUP_GUIDE.md    Detailed setup
- DEPLOYMENT.md     Cloud deployment
- ARCHITECTURE.md   System design
```

---

## 💡 Pro Tips

### Tip 1: Faster Development
```bash
# Use Python with -u flag for unbuffered output
python -u api.py

# Use npm with verbose logging
npm run dev -- --debug
```

### Tip 2: Monitor GPU Usage
```bash
# Watch GPU in real-time
nvidia-smi -l 1

# Get detailed GPU info
nvidia-smi -q
```

### Tip 3: Keep Multiple Terminals Open
- Terminal 1: Backend
- Terminal 2: Frontend
- Terminal 3: Git/npm commands
- Terminal 4: Testing/debugging

### Tip 4: Use Environment Variables
```powershell
# Set for session
$env:API_URL = "http://127.0.0.1:8000"

# Use in code
$env:API_URL
```

---

## ⏱️ Expected Times

| Task | Time |
|------|------|
| First setup | 5 min |
| Starting servers | 30 sec |
| API response | <500ms (GPU) |
| Frontend page load | <1 sec |
| Image prediction | <2 sec |
| Full build | 1-2 min |

---

## 🚨 Common Issues & Fixes

| Issue | Command |
|-------|---------|
| Port in use | `Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess \| Stop-Process -Force` |
| Dependencies not installed | `pip install -r requirements.txt` |
| npm not found | Install Node.js |
| Python venv not activating | `. .\venv\Scripts\Activate.ps1` (note the dot) |
| CORS error | Check API URL in App.jsx |

---

**Print this page or save for quick reference!** 📋

Last updated: 2024
