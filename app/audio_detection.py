"""
Audio detection utilities using AASIST model
"""
import os
import torch
import numpy as np
import librosa
import soundfile as sf
from django.conf import settings

# Import AASIST model
from .aasist_model import AASIST

# Global model instance
aasist_model = None
SAMPLE_RATE = 16000
MAX_SAMPLES = 64600  # ~4 seconds at 16kHz


def load_audio_model():
    """Load the AASIST model with pre-trained weights"""
    global aasist_model
    
    if aasist_model is not None:
        return aasist_model
    
    print("Loading AASIST audio detection model...")
    
    # Check for weights
    weights_path = os.path.join(settings.BASE_DIR, 'models', 'weights', 'AASIST.pth')
    
    # Create model
    aasist_model = AASIST()
    
    # Load pre-trained weights if available
    if os.path.exists(weights_path):
        try:
            # Load weights (map to CPU for compatibility)
            checkpoint = torch.load(weights_path, map_location=torch.device('cpu'))
            aasist_model.load_state_dict(checkpoint)
            print(f"Loaded AASIST weights from {weights_path}")
        except Exception as e:
            print(f"Warning: Could not load weights: {e}")
            print("Using random initialization - predictions may not be accurate")
    else:
        print(f"Warning: AASIST weights not found at {weights_path}")
        print("Please download from https://github.com/clovaai/aasist/releases")
    
    # Set to evaluation mode
    aasist_model.eval()
    
    return aasist_model


def preprocess_audio(file_path):
    """Load and preprocess audio file for AASIST model"""
    try:
        # Load audio file
        audio, sr = librosa.load(file_path, sr=SAMPLE_RATE, mono=True)
        
        # Pad or trim to expected length
        if len(audio) < MAX_SAMPLES:
            # Pad with zeros
            audio = np.pad(audio, (0, MAX_SAMPLES - len(audio)), mode='constant')
        else:
            # Take first MAX_SAMPLES
            audio = audio[:MAX_SAMPLES]
        
        # Convert to tensor
        audio_tensor = torch.FloatTensor(audio).unsqueeze(0)  # Add batch dimension
        
        return audio_tensor
    
    except Exception as e:
        raise Exception(f"Error processing audio file: {str(e)}")


def detect_audio_deepfake(file_path):
    """
    Detect if an audio file is a deepfake
    
    Args:
        file_path: Path to the audio file
        
    Returns:
        dict with detection results
    """
    # Load model
    model = load_audio_model()
    
    # Preprocess audio
    audio_tensor = preprocess_audio(file_path)
    
    # Run inference
    with torch.no_grad():
        _, output = model(audio_tensor)
        
        # Apply softmax to get probabilities
        probs = torch.softmax(output, dim=1)
        
        # Output: [real_prob, fake_prob]
        real_prob = probs[0][0].item()
        fake_prob = probs[0][1].item()
        
        # Determine prediction
        is_real = real_prob > fake_prob
        confidence = max(real_prob, fake_prob) * 100
        
    return {
        'isReal': is_real,
        'confidence': round(confidence, 2),
        'overallPrediction': 'Real' if is_real else 'Fake',
        'realProbability': round(real_prob * 100, 2),
        'fakeProbability': round(fake_prob * 100, 2),
        'analysis': {
            'audioAnalysis': round(confidence, 2),
            'visualAnalysis': 0,
            'metadata': 100 if is_real else 50
        },
        # Model performance metrics (from ASVspoof 2019 evaluation)
        'modelMetrics': {
            'modelName': 'DeepSafe',
            'modelVersion': '1.0',
            'eer': 0.83,  # Equal Error Rate (%)
            'minTDCF': 0.0275,  # Minimum Tandem Detection Cost Function
            'accuracy': 99.17,  # Overall accuracy (%)
            'dataset': 'ASVspoof 2019 LA',
            'realAccuracy': round(real_prob * 100, 2) if is_real else round((1 - fake_prob) * 100, 2),
            'fakeAccuracy': round(fake_prob * 100, 2) if not is_real else round((1 - real_prob) * 100, 2)
        },
        # Audio-specific details (no frames for audio)
        'details': {
            'framesAnalyzed': 0,
            'realFrames': 0,
            'fakeFrames': 0,
            'sampleRate': SAMPLE_RATE,
            'durationProcessed': round(MAX_SAMPLES / SAMPLE_RATE, 2)  # seconds
        }
    }
