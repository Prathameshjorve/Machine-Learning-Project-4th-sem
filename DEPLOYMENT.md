# 🚀 Deployment Guide

Complete guide to deploy the Solar Panel Fault Detection System to production.

## Quick Deployment Options

| Platform | Difficulty | Cost | Setup Time |
|----------|-----------|------|-----------|
| **Heroku** | ⭐ Easy | $7-50/mo | 5 min |
| **Vercel** (Frontend) | ⭐ Easy | Free-20/mo | 2 min |
| **AWS EC2** | ⭐⭐⭐ Medium | $10-100+/mo | 30 min |
| **DigitalOcean** | ⭐⭐ Easy | $4-40/mo | 15 min |
| **Google Cloud** | ⭐⭐⭐ Medium | $0-100+/mo | 20 min |
| **Azure** | ⭐⭐⭐ Medium | $0-100+/mo | 20 min |
| **Docker + Any VPS** | ⭐⭐ Medium | Varies | 20 min |

## 📦 Heroku Deployment (Fastest)

### 1. Create Heroku Account
- Go to https://www.heroku.com
- Sign up for free account
- Install Heroku CLI

### 2. Deploy Backend

```bash
# Navigate to backend folder
cd backend

# Login to Heroku
heroku login

# Create app
heroku create solar-panel-api

# Set buildpack
heroku buildpacks:add heroku/python

# Add environment variables
heroku config:set PYTHONUNBUFFERED=1

# Deploy
git push heroku main
```

Backend will be at: `https://solar-panel-api.herokuapp.com`

### 3. Deploy Frontend to Vercel (Recommended)

```bash
cd frontend

# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts
# Select framework: Vite
# Build command: npm run build
# Output directory: dist
```

Frontend will be at: `https://your-project.vercel.app`

### 4. Connect Frontend to Backend

Edit `frontend/src/App.jsx`:

```javascript
const API_URL = "https://solar-panel-api.herokuapp.com";
```

## 🖥️ AWS EC2 Deployment

### 1. Create EC2 Instance

```bash
# Launch EC2 instance
# Ubuntu 22.04 LTS
# t3.medium (2vCPU, 4GB RAM)
# Storage: 30GB
# Security group: Allow 80, 443, 8000
```

### 2. SSH into Instance

```bash
ssh -i your-key.pem ubuntu@your-ip-address
```

### 3. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python
sudo apt install python3.10 python3.10-venv python3-pip -y

# Install Node
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs -y

# Install Nginx
sudo apt install nginx -y

# Install SSL (Let's Encrypt)
sudo apt install certbot python3-certbot-nginx -y
```

### 4. Deploy Backend

```bash
# Clone repository
git clone <your-repo> ~/solar-panel
cd ~/solar-panel/backend

# Create virtual environment
python3.10 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create systemd service
sudo nano /etc/systemd/system/solar-api.service
```

Paste this content:

```ini
[Unit]
Description=Solar Panel API
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/solar-panel/backend
Environment="PATH=/home/ubuntu/solar-panel/backend/venv/bin"
ExecStart=/home/ubuntu/solar-panel/backend/venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker -b 127.0.0.1:8000 api:app
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# Enable service
sudo systemctl daemon-reload
sudo systemctl enable solar-api
sudo systemctl start solar-api

# Check status
sudo systemctl status solar-api
```

### 5. Deploy Frontend

```bash
cd ~/solar-panel/frontend

# Build
npm install
npm run build

# Copy to Nginx
sudo cp -r dist/* /var/www/html/
```

### 6. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/default
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL certificates (will be created by certbot)
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/html;
        try_files $uri /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 7. Get SSL Certificate

```bash
sudo certbot --nginx -d your-domain.com
```

### 8. Test Deployment

```bash
# Test frontend
curl https://your-domain.com

# Test backend
curl https://your-domain.com/api/health
```

## 🐳 Docker Deployment

### 1. Create Dockerfiles

**backend/Dockerfile:**
```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000"]
```

**frontend/Dockerfile:**
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - PYTHONUNBUFFERED=1
    restart: always
    volumes:
      - ./best_efficientnet_model.pth:/app/best_efficientnet_model.pth
      - ./classes.json:/app/classes.json

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=http://localhost:8000
    depends_on:
      - backend
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certificates:/etc/nginx/certs:ro
    depends_on:
      - backend
      - frontend
    restart: always
```

### 3. Run with Docker

```bash
# Build images
docker-compose build

# Run containers
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

## ☁️ Google Cloud Run (Serverless)

### Backend Deployment

```bash
# Install Google Cloud CLI
curl https://sdk.cloud.google.com | bash

# Login
gcloud auth login

# Create project
gcloud projects create solar-panel-api

# Set project
gcloud config set project solar-panel-api

# Deploy
gcloud run deploy solar-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --memory 2Gi \
  --timeout 3600 \
  --allow-unauthenticated
```

### Frontend Deployment

```bash
cd frontend

npm run build

# Deploy to Firebase Hosting
npm install -g firebase-tools

firebase login

firebase init

firebase deploy
```

## 🔐 Production Checklist

- [ ] Enable HTTPS/SSL certificates
- [ ] Set up firewall rules
- [ ] Enable CORS only for your domain
- [ ] Add rate limiting to API
- [ ] Implement API authentication (optional)
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Monitor GPU/CPU usage
- [ ] Set up auto-scaling (if possible)
- [ ] Enable security headers (HSTS, CSP, etc.)
- [ ] Use environment variables for secrets
- [ ] Set up continuous deployment (CI/CD)

## 📊 Monitoring Setup

### AWS CloudWatch

```bash
# Install CloudWatch agent
aws s3 cp s3://amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb . -region us-east-1

sudo dpkg -i -E ./amazon-cloudwatch-agent.deb
```

### Logging

```python
# Add to backend api.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

## 🔄 CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        run: |
          git remote add heroku https://git.heroku.com/solar-panel-api.git
          git push -u heroku main
        env:
          HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
```

## 💰 Cost Estimation

### Monthly Costs

| Service | CPU | Memory | Cost |
|---------|-----|--------|------|
| Heroku | 0.5 | 512MB | $7 |
| Heroku | 2 | 2GB | $50 |
| AWS t3.micro | 1 | 1GB | $7 |
| AWS t3.small | 2 | 2GB | $17 |
| DigitalOcean | 1 | 1GB | $4 |
| DigitalOcean | 2 | 2GB | $12 |
| GPU (NVIDIA T4) | - | - | $0.35/hr |

**Example Setup:**
- Frontend (Vercel): **Free** (up to 100GB/mo)
- Backend (Heroku): **$7-50/mo**
- Database (optional): **$5-15/mo**
- **Total: $12-65/mo**

## 🆘 Troubleshooting Deployments

### Backend won't start
```bash
# Check logs
heroku logs --tail

# Verify requirements.txt
pip freeze > requirements.txt
git add requirements.txt
git commit -m "Update requirements"
git push heroku main
```

### API not connecting
```bash
# Test backend
curl https://your-domain.com/health

# Update frontend API URL
# Edit src/App.jsx, ensure correct API_URL
```

### CORS errors
```python
# In backend api.py, verify CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],
    # ...
)
```

### Frontend won't load
```bash
# Check build
npm run build

# Verify dist/ folder has files
ls frontend/dist

# Test locally
npm run preview
```

## 📚 Additional Resources

- [Heroku Python Guide](https://devcenter.heroku.com/articles/getting-started-with-python)
- [AWS EC2 User Guide](https://docs.aws.amazon.com/ec2/)
- [Google Cloud Run Docs](https://cloud.google.com/run/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

## 🎯 Recommended Deployment

For beginners:
1. Frontend → Vercel (Free, easiest)
2. Backend → Heroku (Easy, affordable)

For production:
1. Frontend → CloudFlare Pages or AWS CloudFront
2. Backend → AWS EC2 with RDS
3. Database → AWS RDS PostgreSQL

---

Questions? See [SETUP_GUIDE.md](./SETUP_GUIDE.md) or check platform-specific docs.
