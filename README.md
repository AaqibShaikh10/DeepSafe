<div align="center">

# 🛡️ DeepSafe

### AI-Powered Deepfake Detection System

[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-3.2-092E20?style=for-the-badge&logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.16-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://tensorflow.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-Latest-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org)

**Protect the Truth. Detect the Fake.**

[Live Demo](#-demo) • [Features](#-features) • [Installation](#-installation) • [Usage](#-usage) • [API Documentation](#-api-documentation)

---

<img src="frontend/src/assets/hero-robot.jpg" alt="DeepSafe Banner" width="700"/>

</div>

---

## 📋 Overview

**DeepSafe** is a cutting-edge, full-stack web application that leverages state-of-the-art deep learning models to detect deepfake content in both **video** and **audio** files. Built as a Final Year Project (FYP), it combines the power of academic-grade AI models with a modern, user-friendly interface.

### 🎯 Key Capabilities

| Media Type | Detection Model | Accuracy | Dataset |
|------------|-----------------|----------|---------|
| **Video** | XceptionNet (Transfer Learning) | ~95% | FaceForensics++ |
| **Audio** | AASIST (Graph Attention Networks) | 99.17% | ASVspoof 2019 LA |

---

## ✨ Features

### 🔍 Core Detection
- **Video Deepfake Detection** - Frame-by-frame analysis using XceptionNet CNN architecture
- **Audio Deepfake Detection** - AASIST model with spectro-temporal graph attention networks
- **Real-time Processing** - Upload and analyze files with live progress tracking
- **Detailed Results** - Confidence scores, frame analysis, and visual charts

### 👤 User Management
- **Secure Authentication** - User registration and login with session management
- **Detection History** - Track and review all past detection analyses
- **User Dashboard** - Personalized view of detection statistics and history

### 🛠️ Admin Features
- **Admin Dashboard** - System statistics and user management
- **User Analytics** - View detection patterns and usage metrics
- **Export Capabilities** - Download user data as CSV reports

### 📊 Visualization
- **Interactive Charts** - Bar charts, pie charts, and donut charts using Recharts
- **Frame-by-Frame View** - Visual representation of analyzed video frames
- **PDF Report Generation** - Download detailed analysis reports

### 🎨 Modern UI/UX
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- **Dark Theme** - Eye-friendly cyberpunk-inspired dark interface
- **Smooth Animations** - Micro-interactions and seamless transitions
- **Glassmorphism Effects** - Modern glass-card design elements

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           FRONTEND                                  │
│     React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui         │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ REST API (JSON)
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                            BACKEND                                  │
│                     Django 3.2 + REST API                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────────┐  │
│  │ User Auth API   │  │ Detection API   │  │  Admin API         │  │
│  └─────────────────┘  └─────────────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          ▼                       ▼                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   XceptionNet   │     │     AASIST      │     │   PostgreSQL    │
│  (Video Model)  │     │  (Audio Model)  │     │    Database     │
│  TensorFlow/    │     │    PyTorch      │     │                 │
│    Keras        │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Django 3.2** | Web framework & REST API |
| **TensorFlow 2.16** | XceptionNet video detection model |
| **PyTorch** | AASIST audio detection model |
| **OpenCV** | Video frame extraction & face detection |
| **PostgreSQL** | Primary database |
| **Gunicorn** | Production WSGI server |
| **WhiteNoise** | Static file serving |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI library |
| **TypeScript** | Type-safe JavaScript |
| **Vite** | Build tool & dev server |
| **TailwindCSS** | Utility-first CSS framework |
| **shadcn/ui** | Radix-based UI components |
| **Recharts** | Data visualization |
| **React Router** | Client-side routing |
| **jsPDF** | PDF report generation |

### AI/ML Models
| Model | Architecture | Purpose |
|-------|--------------|---------|
| **XceptionNet** | CNN with depthwise separable convolutions | Video deepfake detection via facial manipulation detection |
| **AASIST** | Graph Attention Networks + SincConv | Audio spoofing detection (voice cloning, TTS) |

---

## 📁 Project Structure

```
DeepSafe/
├── 📁 app/                          # Django application
│   ├── api_views.py                 # REST API endpoints
│   ├── views.py                     # Video detection logic
│   ├── audio_detection.py           # Audio detection functions
│   ├── aasist_model.py              # AASIST model architecture
│   ├── models.py                    # Database models
│   ├── admin.py                     # Django admin config
│   └── urls.py                      # URL routing
│
├── 📁 deepfake_detector/            # Django project settings
│   ├── settings.py                  # Configuration
│   ├── urls.py                      # Root URL config
│   └── wsgi.py                      # WSGI application
│
├── 📁 frontend/                     # React frontend
│   ├── 📁 src/
│   │   ├── 📁 components/           # Reusable components
│   │   │   ├── Navigation.tsx       # Navigation bar
│   │   │   ├── HeroSection.tsx      # Landing page hero
│   │   │   ├── DetectionSection.tsx # Detection interface
│   │   │   └── 📁 ui/               # shadcn/ui components
│   │   ├── 📁 pages/                # Page components
│   │   │   ├── Detect.tsx           # Main detection page
│   │   │   ├── Dashboard.tsx        # User dashboard
│   │   │   ├── Admin.tsx            # Admin panel
│   │   │   ├── Login.tsx            # Login page
│   │   │   └── Register.tsx         # Registration page
│   │   └── 📁 hooks/                # Custom React hooks
│   └── package.json                 # Node dependencies
│
├── 📁 models/
│   └── 📁 weights/                  # Pre-trained model weights
│       ├── xception_deepfake.h5     # XceptionNet weights (~85MB)
│       └── AASIST.pth               # AASIST weights (~1.3MB)
│
├── 📄 requirements.txt              # Python dependencies
├── 📄 Dockerfile                    # Docker configuration
├── 📄 manage.py                     # Django CLI
└── 📄 README.md                     # This file
```

---

## ⚙️ Installation

### Prerequisites

- **Python 3.9+**
- **Node.js 18+** and **npm** (or **bun**)
- **PostgreSQL** (or use SQLite for development)
- **Git**

### Step 1: Clone the Repository

```bash
git clone https://github.com/AaqibShaikh10/DeepSafe.git
cd DeepSafe
```

### Step 2: Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### Step 3: Database Setup

**Option A: PostgreSQL (Recommended)**
```bash
# Create database
psql -U postgres -c "CREATE DATABASE deepsafe;"

# Update settings.py with your PostgreSQL credentials
```

**Option B: SQLite (Quick Start)**
```python
# In deepfake_detector/settings.py, change DATABASES to:
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

```bash
# Run migrations
python manage.py migrate

# Create superuser (admin)
python manage.py createsuperuser
```

### Step 4: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
# or
bun install
```

### Step 5: Model Weights

The model weights should already be in `models/weights/`:
- `xception_deepfake.h5` - XceptionNet model for video detection
- `AASIST.pth` - AASIST model for audio detection

If missing, the system will use random initialization (not recommended for production).

---

## 🚀 Usage

### Development Mode

**Terminal 1 - Backend:**
```bash
# Activate virtual environment first
python manage.py runserver
# Runs on http://127.0.0.1:8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### Production Deployment

**Build Frontend:**
```bash
cd frontend
npm run build
```

**Run with Gunicorn:**
```bash
gunicorn --bind 0.0.0.0:8080 deepfake_detector.wsgi:application
```

**Docker:**
```bash
docker build -t deepsafe .
docker run -p 8080:8080 deepsafe
```

---

## 📡 API Documentation

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/logout` | POST | User logout |
| `/api/auth/user` | GET | Get current user info |

### Detection Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/detect` | POST | Analyze video for deepfakes |
| `/api/detect/audio` | POST | Analyze audio for deepfakes |
| `/api/history` | GET | Get user's detection history |

### Admin Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/stats` | GET | System statistics |
| `/api/admin/users` | GET | List all users |
| `/api/admin/users/<id>/toggle` | POST | Enable/disable user |
| `/api/admin/users/<id>/history` | GET | User's detection history |
| `/api/admin/export/users` | GET | Export users to CSV |

### Example: Video Detection Request

```bash
curl -X POST http://127.0.0.1:8000/api/detect \
  -F "file=@video.mp4" \
  -F "filename=video.mp4" \
  -F "type=video/mp4"
```

### Example Response

```json
{
  "isReal": false,
  "confidence": 87.5,
  "overallPrediction": "Fake",
  "analysis": {
    "visualAnalysis": 87.5,
    "audioAnalysis": 0,
    "metadata": 100
  },
  "details": {
    "framesAnalyzed": 45,
    "realFrames": 12,
    "fakeFrames": 33
  },
  "frames": [
    {
      "filename": "frame_001.jpg",
      "imageUrl": "/media/frames/frame_001.jpg",
      "prediction": "Fake",
      "confidence": 92.3,
      "isFake": true
    }
  ]
}
```

---

## 🔬 How It Works

### Video Detection Pipeline

```mermaid
graph LR
    A[Upload Video] --> B[Extract Frames]
    B --> C[Face Detection]
    C --> D[Remove Duplicates]
    D --> E[XceptionNet Analysis]
    E --> F[Aggregate Results]
    F --> G[Return Prediction]
```

1. **Frame Extraction** - Video is sampled at regular intervals using OpenCV
2. **Face Detection** - Haar Cascade classifier identifies faces in frames
3. **Duplicate Removal** - Image hashing removes similar frames
4. **AI Analysis** - XceptionNet classifies each face as real/fake
5. **Aggregation** - Final prediction based on majority voting

### Audio Detection Pipeline

```mermaid
graph LR
    A[Upload Audio] --> B[Preprocess]
    B --> C[Feature Extraction]
    C --> D[AASIST Model]
    D --> E[Softmax Output]
    E --> F[Return Prediction]
```

1. **Preprocessing** - Audio normalized to 16kHz, mono channel
2. **Feature Extraction** - SincConv layer extracts raw audio features
3. **Graph Attention** - Spectro-temporal graph attention networks analyze patterns
4. **Classification** - Softmax outputs real/fake probabilities

---

## 🖼️ Screenshots

### Home Page
The landing page features a modern cyberpunk design with gradient text and animated elements.

### Detection Interface
Upload videos or audio files with drag-and-drop support and real-time analysis progress.

### Results Dashboard
Visual charts showing detection confidence, frame analysis breakdown, and detailed metrics.

### Admin Panel
Comprehensive admin dashboard with user management, statistics, and export capabilities.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is developed as a Final Year Project for educational purposes.

---

## 🙏 Acknowledgments

- **XceptionNet** - Based on the Xception architecture by François Chollet
- **AASIST** - Audio Anti-Spoofing using Integrated Spectro-Temporal Graph Attention Networks by NAVER Corp
- **shadcn/ui** - Beautiful Radix-based React components
- **FaceForensics++** - Large-scale deepfake detection benchmark dataset
- **ASVspoof 2019** - Audio spoofing detection challenge dataset

---

## 📧 Contact

For questions or feedback, please reach out through the contact form on the application or create an issue on GitHub.

---

<div align="center">

**Built with ❤️ for a safer digital future**

⭐ Star this repository if you find it helpful!

</div>
