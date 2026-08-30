# DeepSafe

**AI-Powered Deepfake Detection System**

[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-3.2-092E20?style=flat-square&logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.16-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)](https://tensorflow.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-Latest-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org)

DeepSafe is a full-stack web application that uses deep learning models to detect deepfake content in video and audio files. It started as a final year project and combines academic-grade detection models with a working web interface for uploading, analyzing, and reviewing media.

## Overview

The system runs two separate detection pipelines, one for video and one for audio, each backed by a different model trained on a standard benchmark dataset for its domain.

| Media Type | Detection Model | Accuracy | Dataset |
|------------|-----------------|----------|---------|
| Video | XceptionNet (Transfer Learning) | ~95% | FaceForensics++ |
| Audio | AASIST (Graph Attention Networks) | 99.17% | ASVspoof 2019 LA |

## Features

**Core Detection**
- Video deepfake detection: frame-by-frame analysis using an XceptionNet CNN
- Audio deepfake detection: AASIST model with spectro-temporal graph attention
- Real-time processing with live progress tracking during upload and analysis
- Detailed results including confidence scores, per-frame breakdowns, and charts

**User Management**
- Authentication with registration, login, and session handling
- Detection history so users can review past analyses
- A dashboard summarizing each user's detection stats

**Admin**
- Admin dashboard with system-wide statistics and user management
- Usage analytics across detection patterns
- CSV export of user data

**Visualization**
- Bar, pie, and donut charts built with Recharts
- Frame-by-frame visual breakdown for video results
- PDF report generation for completed analyses

**Interface**
- Responsive layout for desktop, tablet, and mobile
- Dark, cyberpunk-inspired theme
- Glassmorphism styling and light UI animations

## Architecture

```
                          FRONTEND
     React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui
                              |
                       REST API (JSON)
                              |
                          BACKEND
                    Django 3.2 + REST API
     +----------------+  +----------------+  +----------------+
     | User Auth API  |  | Detection API  |  | Admin API      |
     +----------------+  +----------------+  +----------------+
                              |
            +-----------------+-----------------+
            |                 |                 |
     +--------------+  +--------------+  +--------------+
     | XceptionNet  |  |   AASIST     |  |  PostgreSQL  |
     | (Video)      |  |   (Audio)    |  |  Database    |
     | TensorFlow/  |  |   PyTorch    |  |              |
     | Keras        |  |              |  |              |
     +--------------+  +--------------+  +--------------+
```

## Tech Stack

**Backend**

| Technology | Purpose |
|------------|---------|
| Django 3.2 | Web framework and REST API |
| TensorFlow 2.16 | XceptionNet video detection model |
| PyTorch | AASIST audio detection model |
| OpenCV | Video frame extraction and face detection |
| PostgreSQL | Primary database |
| Gunicorn | Production WSGI server |
| WhiteNoise | Static file serving |

**Frontend**

| Technology | Purpose |
|------------|---------|
| React 18 | UI library |
| TypeScript | Type-safe JavaScript |
| Vite | Build tool and dev server |
| TailwindCSS | Utility-first CSS |
| shadcn/ui | Radix-based UI components |
| Recharts | Data visualization |
| React Router | Client-side routing |
| jsPDF | PDF report generation |

**AI/ML Models**

| Model | Architecture | Purpose |
|-------|--------------|---------|
| XceptionNet | CNN with depthwise separable convolutions | Video deepfake detection via facial manipulation analysis |
| AASIST | Graph attention networks + SincConv | Audio spoofing detection (voice cloning, TTS) |

## Project Structure

```
DeepSafe/
├── app/                          # Django application
│   ├── api_views.py              # REST API endpoints
│   ├── views.py                  # Video detection logic
│   ├── audio_detection.py        # Audio detection functions
│   ├── aasist_model.py           # AASIST model architecture
│   ├── models.py                 # Database models
│   ├── admin.py                  # Django admin config
│   └── urls.py                   # URL routing
│
├── deepfake_detector/            # Django project settings
│   ├── settings.py               # Configuration
│   ├── urls.py                   # Root URL config
│   └── wsgi.py                   # WSGI application
│
├── frontend/                     # React frontend
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   │   ├── Navigation.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── DetectionSection.tsx
│   │   │   └── ui/                # shadcn/ui components
│   │   ├── pages/
│   │   │   ├── Detect.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Admin.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   └── hooks/
│   └── package.json
│
├── models/
│   └── weights/
│       ├── xception_deepfake.h5   # XceptionNet weights (~85MB)
│       └── AASIST.pth             # AASIST weights (~1.3MB)
│
├── requirements.txt
├── Dockerfile
├── manage.py
└── README.md
```

## Installation

### Prerequisites

- Python 3.9+
- Node.js 18+ and npm (or bun)
- PostgreSQL (or SQLite for local development)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AaqibShaikh10/DeepSafe.git
cd DeepSafe
```

### 2. Backend setup

```bash
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Database setup

**Option A: PostgreSQL (recommended)**

```bash
psql -U postgres -c "CREATE DATABASE deepsafe;"
```

Update `settings.py` with your PostgreSQL credentials.

**Option B: SQLite (quick start)**

In `deepfake_detector/settings.py`:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

Then run migrations and create an admin user:

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 4. Frontend setup

```bash
cd frontend
npm install     # or: bun install
```

### 5. Model weights

The model weights should already be present in `models/weights/`:

- `xception_deepfake.h5`: XceptionNet model for video detection
- `AASIST.pth`: AASIST model for audio detection

If they're missing, the system falls back to random initialization, which isn't suitable for production use.

## Usage

### Development

**Backend** (terminal 1):

```bash
python manage.py runserver
# Runs on http://127.0.0.1:8000
```

**Frontend** (terminal 2):

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### Production

Build the frontend:

```bash
cd frontend
npm run build
```

Run with Gunicorn:

```bash
gunicorn --bind 0.0.0.0:8080 deepfake_detector.wsgi:application
```

Or with Docker:

```bash
docker build -t deepsafe .
docker run -p 8080:8080 deepsafe
```

## API Documentation

### Authentication

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/logout` | POST | User logout |
| `/api/auth/user` | GET | Get current user info |

### Detection

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/detect` | POST | Analyze video for deepfakes |
| `/api/detect/audio` | POST | Analyze audio for deepfakes |
| `/api/history` | GET | Get user's detection history |

### Admin

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/stats` | GET | System statistics |
| `/api/admin/users` | GET | List all users |
| `/api/admin/users/<id>/toggle` | POST | Enable or disable a user |
| `/api/admin/users/<id>/history` | GET | A user's detection history |
| `/api/admin/export/users` | GET | Export users to CSV |

### Example: video detection request

```bash
curl -X POST http://127.0.0.1:8000/api/detect \
  -F "file=@video.mp4" \
  -F "filename=video.mp4" \
  -F "type=video/mp4"
```

### Example response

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

## How It Works

### Video detection pipeline

```mermaid
graph LR
    A[Upload Video] --> B[Extract Frames]
    B --> C[Face Detection]
    C --> D[Remove Duplicates]
    D --> E[XceptionNet Analysis]
    E --> F[Aggregate Results]
    F --> G[Return Prediction]
```

1. Frames are sampled from the video at regular intervals using OpenCV.
2. A Haar Cascade classifier detects faces in each sampled frame.
3. Duplicate or near-identical frames are removed using image hashing.
4. XceptionNet classifies each remaining face as real or fake.
5. The final prediction is based on majority voting across frames.

### Audio detection pipeline

```mermaid
graph LR
    A[Upload Audio] --> B[Preprocess]
    B --> C[Feature Extraction]
    C --> D[AASIST Model]
    D --> E[Softmax Output]
    E --> F[Return Prediction]
```

1. Audio is normalized to 16kHz, mono channel.
2. A SincConv layer extracts raw audio features.
3. Spectro-temporal graph attention layers analyze those features for spoofing patterns.
4. A softmax layer outputs the final real/fake probabilities.

## Screenshots

- **Home page**: landing page with the project overview and entry point to detection.
- **Detection interface**: drag-and-drop upload for video or audio, with live analysis progress.
- **Results dashboard**: confidence scores, frame breakdowns, and detailed metrics.
- **Admin panel**: user management, system stats, and CSV export.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push the branch: `git push origin feature/amazing-feature`
5. Open a pull request.

## License

This project was developed as a final year project for educational purposes.

## Acknowledgments

- XceptionNet, based on the Xception architecture by François Chollet
- AASIST, Audio Anti-Spoofing using Integrated Spectro-Temporal Graph Attention Networks, by NAVER Corporation
- shadcn/ui for the Radix-based React components
- FaceForensics++, the deepfake detection benchmark dataset used for the video model
- ASVspoof 2019, the audio spoofing detection dataset used for the audio model

## Contact

For questions or feedback, email aaqibshaikh300@gmail.com or open an issue on GitHub.
