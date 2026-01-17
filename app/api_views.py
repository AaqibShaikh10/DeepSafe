"""
REST API Views for React Frontend Integration
Provides JSON endpoints for detection and authentication
"""
import os
import gc
import json
import shutil
import cv2
import numpy as np
from PIL import Image
import imagehash
from datetime import datetime, timedelta

from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_GET
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.core.files.storage import FileSystemStorage
from django.conf import settings
from django.db.models import Count, Q

from .models import DetectionHistory

# Import detection utilities from views
from .views import (
    model, face_cascade, clear_memory,
    check_faces_in_video, FrameCapture, 
    remove_non_face_and_duplicate_frames
)

import tf_keras
from tf_keras.preprocessing import image as keras_image
from tf_keras.applications.xception import preprocess_input


@csrf_exempt
@require_POST
def api_detect(request):
    """
    API endpoint for deepfake detection.
    Accepts video file upload and returns JSON results.
    """
    try:
        if 'file' not in request.FILES:
            return JsonResponse({
                'error': 'No file provided',
                'message': 'Please upload a video or audio file'
            }, status=400)
        
        uploaded_file = request.FILES['file']
        
        # Clear previous media files
        media_dir = settings.MEDIA_ROOT
        if os.path.exists(media_dir):
            shutil.rmtree(media_dir)
        os.makedirs(media_dir)
        
        # Save uploaded file
        fs = FileSystemStorage()
        file_path = fs.save(uploaded_file.name, uploaded_file)
        full_path = os.path.join(settings.MEDIA_ROOT, file_path)
        
        # Check for faces in video
        faces_detected = check_faces_in_video(full_path)
        if not faces_detected:
            return JsonResponse({
                'error': 'No faces detected',
                'message': 'No faces were found in the uploaded video. Please upload a video containing faces.'
            }, status=400)
        
        # Extract frames
        frame_success = FrameCapture(full_path)
        if not frame_success:
            return JsonResponse({
                'error': 'Frame extraction failed',
                'message': 'Could not extract frames from the video.'
            }, status=500)
        
        frames_dir = os.path.join(settings.MEDIA_ROOT, 'frames')
        frame_files = [f for f in os.listdir(frames_dir) if f.endswith(('.jpg', '.png'))]
        
        if not frame_files:
            return JsonResponse({
                'error': 'No valid frames',
                'message': 'No valid face frames could be extracted from the video.'
            }, status=400)
        
        # Evaluate frames
        total_confidence = 0
        num_frames = 0
        fake_count = 0
        real_count = 0
        frame_results = []  # Store per-frame results
        
        for filename in sorted(frame_files):
            img_path = os.path.join(frames_dir, filename)
            img = keras_image.load_img(img_path, target_size=(224, 224))
            img_array = keras_image.img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0)
            img_array = preprocess_input(img_array.astype(np.float32))
            
            prediction = model.predict(img_array, verbose=0)[0]
            confidence = float(prediction[1])  # Fake probability
            total_confidence += confidence
            num_frames += 1
            
            is_frame_fake = confidence >= 0.60  # Raised threshold to reduce false positives
            if is_frame_fake:
                fake_count += 1
            else:
                real_count += 1
            
            # Store frame result with image URL
            frame_results.append({
                'filename': filename,
                'imageUrl': f'/media/frames/{filename}',
                'prediction': 'Fake' if is_frame_fake else 'Real',
                'confidence': round(confidence * 100, 2),
                'isFake': is_frame_fake
            })
        
        # Calculate results
        if num_frames > 0:
            avg_confidence = float(total_confidence / num_frames)
            is_real = avg_confidence < 0.60  # Raised threshold to reduce false positives
            # Confidence percentage - how confident we are in our prediction
            confidence_pct = round((1 - avg_confidence if is_real else avg_confidence) * 100, 2)
        else:
            is_real = True
            confidence_pct = 0.0
        
        # Clear memory
        clear_memory()
        
        # Save to history if user is authenticated
        if request.user.is_authenticated:
            
            DetectionHistory.objects.create(
                user=request.user,
                filename=uploaded_file.name,
                file_type='video',
                is_real=is_real,
                confidence=confidence_pct,
                overall_prediction='Real' if is_real else 'Fake',
                frames_analyzed=num_frames,
                real_frames=real_count,
                fake_frames=fake_count
            )
        
        return JsonResponse({
            'isReal': bool(is_real),
            'confidence': float(confidence_pct),
            'overallPrediction': 'Real' if is_real else 'Fake',
            'analysis': {
                'visualAnalysis': float(confidence_pct),
                'audioAnalysis': 0,
                'metadata': 100 if is_real else 50
            },
            'details': {
                'framesAnalyzed': int(num_frames),
                'realFrames': int(real_count),
                'fakeFrames': int(fake_count)
            },
            'frames': frame_results  # Per-frame results with images
        })
        
    except Exception as e:
        import traceback
        print(f"API Detection Error: {str(e)}")
        traceback.print_exc()
        return JsonResponse({
            'error': 'Processing error',
            'message': str(e)
        }, status=500)


@csrf_exempt
@require_POST
def api_detect_audio(request):
    """
    API endpoint for audio deepfake detection using AASIST model.
    """
    try:
        # Import audio detection module
        from .audio_detection import detect_audio_deepfake
        
        # Check for uploaded file
        if 'file' not in request.FILES:
            return JsonResponse({
                'error': 'No file uploaded',
                'message': 'Please select an audio file to analyze.'
            }, status=400)
        
        uploaded_file = request.FILES['file']
        
        # Validate file type
        allowed_extensions = ['.wav', '.mp3', '.flac', '.ogg', '.m4a', '.aac']
        file_ext = os.path.splitext(uploaded_file.name)[1].lower()
        if file_ext not in allowed_extensions:
            return JsonResponse({
                'error': 'Invalid file type',
                'message': f'Supported formats: {", ".join(allowed_extensions)}'
            }, status=400)
        
        # Save uploaded file temporarily
        audio_dir = os.path.join(settings.MEDIA_ROOT, 'audio_uploads')
        os.makedirs(audio_dir, exist_ok=True)
        
        fs = FileSystemStorage(location=audio_dir)
        filename = fs.save(uploaded_file.name, uploaded_file)
        file_path = os.path.join(audio_dir, filename)
        
        try:
            # Run audio deepfake detection
            result = detect_audio_deepfake(file_path)
            
            # Save to history if user is authenticated
            if request.user.is_authenticated:
                DetectionHistory.objects.create(
                    user=request.user,
                    filename=uploaded_file.name,
                    file_type='audio',
                    is_real=result['isReal'],
                    confidence=result['confidence'],
                    overall_prediction=result['overallPrediction'],
                    frames_analyzed=0,
                    real_frames=0,
                    fake_frames=0
                )
            
            return JsonResponse(result)
            
        finally:
            # Cleanup uploaded file
            if os.path.exists(file_path):
                os.remove(file_path)
        
    except Exception as e:
        import traceback
        print(f"Audio Detection Error: {str(e)}")
        traceback.print_exc()
        return JsonResponse({
            'error': 'Processing error',
            'message': str(e)
        }, status=500)


@csrf_exempt
@require_POST
def api_register(request):
    """
    User registration endpoint.
    Expects JSON: { "email": "...", "password": "...", "name": "..." }
    """
    try:
        data = json.loads(request.body)
        email = data.get('email', '').strip()
        password = data.get('password', '')
        name = data.get('name', '').strip()
        
        if not email or not password:
            return JsonResponse({
                'error': 'Missing required fields',
                'message': 'Email and password are required'
            }, status=400)
        
        # Check if user already exists
        if User.objects.filter(email=email).exists():
            return JsonResponse({
                'error': 'User exists',
                'message': 'An account with this email already exists'
            }, status=400)
        
        if User.objects.filter(username=email).exists():
            return JsonResponse({
                'error': 'User exists',
                'message': 'An account with this email already exists'
            }, status=400)
        
        # Create user (using email as username)
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=name.split()[0] if name else '',
            last_name=' '.join(name.split()[1:]) if name and len(name.split()) > 1 else ''
        )
        
        # Log the user in
        login(request, user)
        
        return JsonResponse({
            'success': True,
            'message': 'Registration successful',
            'user': {
                'id': user.id,
                'email': user.email,
                'name': user.get_full_name() or user.username
            }
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON',
            'message': 'Request body must be valid JSON'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': 'Registration failed',
            'message': str(e)
        }, status=500)


@csrf_exempt
@require_POST
def api_login(request):
    """
    User login endpoint.
    Expects JSON: { "email": "...", "password": "..." }
    Also accepts username instead of email for superusers.
    """
    try:
        data = json.loads(request.body)
        email_or_username = data.get('email', '').strip()
        password = data.get('password', '')
        
        if not email_or_username or not password:
            return JsonResponse({
                'error': 'Missing credentials',
                'message': 'Email/username and password are required'
            }, status=400)
        
        # Try to authenticate with email as username first
        user = authenticate(request, username=email_or_username, password=password)
        
        # If that fails, try to find user by email and authenticate with username
        if user is None:
            try:
                user_obj = User.objects.get(email=email_or_username)
                user = authenticate(request, username=user_obj.username, password=password)
            except User.DoesNotExist:
                pass
        
        if user is not None:
            # Check if user account is active
            if not user.is_active:
                return JsonResponse({
                    'error': 'Account disabled',
                    'message': 'Your account has been disabled. Please contact support.'
                }, status=403)
            
            login(request, user)
            return JsonResponse({
                'success': True,
                'message': 'Login successful',
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'name': user.get_full_name() or user.username
                }
            })
        else:
            return JsonResponse({
                'error': 'Invalid credentials',
                'message': 'Invalid email/username or password'
            }, status=401)
            
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON',
            'message': 'Request body must be valid JSON'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': 'Login failed',
            'message': str(e)
        }, status=500)


@csrf_exempt
@require_POST
def api_logout(request):
    """
    User logout endpoint.
    """
    logout(request)
    return JsonResponse({
        'success': True,
        'message': 'Logged out successfully'
    })


@csrf_exempt
def api_user(request):
    """
    Get current user info.
    """
    if request.user.is_authenticated:
        return JsonResponse({
            'authenticated': True,
            'user': {
                'id': request.user.id,
                'email': request.user.email,
                'name': request.user.get_full_name() or request.user.username,
                'is_staff': request.user.is_staff
            }
        })
    else:
        return JsonResponse({
            'authenticated': False,
            'user': None
        })



@csrf_exempt
def api_history(request):
    """
    Get user's detection history.
    """
    if not request.user.is_authenticated:
        return JsonResponse({
            'error': 'Not authenticated',
            'message': 'Please login to view your detection history'
        }, status=401)
    
    # Get user's detection history
    history = DetectionHistory.objects.filter(user=request.user).order_by('-created_at')[:50]
    
    history_list = []
    for item in history:
        history_list.append({
            'id': item.id,
            'filename': item.filename,
            'fileType': item.file_type,
            'isReal': item.is_real,
            'confidence': item.confidence,
            'overallPrediction': item.overall_prediction,
            'framesAnalyzed': item.frames_analyzed,
            'realFrames': item.real_frames,
            'fakeFrames': item.fake_frames,
            'createdAt': item.created_at.isoformat()
        })
    
    return JsonResponse({
        'success': True,
        'history': history_list,
        'count': len(history_list)
    })


@csrf_exempt
@require_POST
def api_send_email(request):
    """
    Send contact form email using Resend API.
    """
    import requests
    
    try:
        data = json.loads(request.body)
        
        # Validate required fields
        required_fields = ['name', 'email', 'subject', 'message']
        for field in required_fields:
            if not data.get(field):
                return JsonResponse({
                    'success': False,
                    'message': f'Missing required field: {field}'
                }, status=400)
        
        name = data['name']
        email = data['email']
        subject = data['subject']
        message = data['message']
        
        # Resend API configuration
        RESEND_API_KEY = getattr(settings, 'RESEND_API_KEY', os.environ.get('RESEND_API_KEY', ''))
        CONTACT_EMAIL = getattr(settings, 'CONTACT_EMAIL', 'contact.deepsafe@gmail.com')
        
        if not RESEND_API_KEY:
            return JsonResponse({
                'success': False,
                'message': 'Email service not configured'
            }, status=500)
        
        # Send email via Resend API
        response = requests.post(
            'https://api.resend.com/emails',
            headers={
                'Authorization': f'Bearer {RESEND_API_KEY}',
                'Content-Type': 'application/json'
            },
            json={
                'from': 'DeepSafe Contact <onboarding@resend.dev>',
                'to': [CONTACT_EMAIL],
                'subject': f'[DeepSafe Contact] {subject}',
                'html': f'''
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #111111;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700;">🛡️ DeepSafe</h1>
                            <p style="margin: 5px 0 0 0; color: #aaaaaa; font-size: 14px;">New Contact Form Submission</p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px; background-color: #ffffff;">
                            <!-- Sender Info -->
                            <table width="100%" style="background-color: #f8f9fa; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #111111;">
                                <tr>
                                    <td style="padding: 20px;">
                                        <p style="margin: 0 0 8px 0; font-size: 12px; color: #666666; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">From</p>
                                        <p style="margin: 0; font-size: 18px; color: #111111; font-weight: 600;">{name}</p>
                                        <p style="margin: 4px 0 0 0; font-size: 14px; color: #0066cc;">{email}</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Subject -->
                            <table width="100%" style="margin-bottom: 24px;">
                                <tr>
                                    <td>
                                        <p style="margin: 0 0 8px 0; font-size: 12px; color: #666666; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Subject</p>
                                        <p style="margin: 0; font-size: 16px; color: #111111; font-weight: 500;">{subject}</p>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Message -->
                            <table width="100%" style="background-color: #f8f9fa; border-radius: 8px; border: 1px solid #e9ecef;">
                                <tr>
                                    <td style="padding: 24px;">
                                        <p style="margin: 0 0 12px 0; font-size: 12px; color: #666666; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Message</p>
                                        <p style="margin: 0; font-size: 15px; color: #333333; line-height: 1.7; white-space: pre-wrap;">{message}</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 20px 40px; background-color: #111111; text-align: center;">
                            <p style="margin: 0; font-size: 12px; color: #888888;">This message was sent via the DeepSafe contact form.</p>
                            <p style="margin: 8px 0 0 0; font-size: 11px; color: #666666;">© 2025 DeepSafe | AI-Powered Deepfake Detection</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
                ''',
                'reply_to': email
            }
        )
        
        if response.status_code == 200:
            return JsonResponse({
                'success': True,
                'message': 'Email sent successfully'
            })
        else:
            error_data = response.json()
            print(f"Resend API Error: {error_data}")
            return JsonResponse({
                'success': False,
                'message': 'Failed to send email'
            }, status=500)
            
    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'message': 'Invalid JSON data'
        }, status=400)
    except Exception as e:
        print(f"Send Email Error: {str(e)}")
        return JsonResponse({
            'success': False,
            'message': 'An error occurred while sending the email'
        }, status=500)


# ===== ADMIN API ENDPOINTS =====

def staff_required(view_func):
    """Decorator to require staff/admin permissions"""
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse({'error': 'Authentication required'}, status=401)
        if not request.user.is_staff:
            return JsonResponse({'error': 'Admin access required'}, status=403)
        return view_func(request, *args, **kwargs)
    return wrapper


@login_required
@staff_required
@require_GET
def api_admin_stats(request):
    """Get system statistics for admin dashboard"""
    try:
        # Total users
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        
        # Total detections
        total_detections = DetectionHistory.objects.count()
        video_detections = DetectionHistory.objects.filter(file_type='video').count()
        audio_detections = DetectionHistory.objects.filter(file_type='audio').count()
        
        # Real vs Fake breakdown
        real_detections = DetectionHistory.objects.filter(is_real=True).count()
        fake_detections = DetectionHistory.objects.filter(is_real=False).count()
        
        # Detections by time period
        now = datetime.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        week_start = today_start - timedelta(days=7)
        month_start = today_start - timedelta(days=30)
        
        today_count = DetectionHistory.objects.filter(created_at__gte=today_start).count()
        week_count = DetectionHistory.objects.filter(created_at__gte=week_start).count()
        month_count = DetectionHistory.objects.filter(created_at__gte=month_start).count()
        
        # Daily detection counts for last 7 days
        daily_stats = []
        for i in range(7):
            day_start = today_start - timedelta(days=i)
            day_end = day_start + timedelta(days=1)
            count = DetectionHistory.objects.filter(
                created_at__gte=day_start,
                created_at__lt=day_end
            ).count()
            daily_stats.append({
                'date': day_start.strftime('%Y-%m-%d'),
                'count': count
            })
        
        return JsonResponse({
            'success': True,
            'stats': {
                'users': {
                    'total': total_users,
                    'active': active_users,
                    'inactive': total_users - active_users
                },
                'detections': {
                    'total': total_detections,
                    'video': video_detections,
                    'audio': audio_detections,
                    'real': real_detections,
                    'fake': fake_detections,
                    'today': today_count,
                    'week': week_count,
                    'month': month_count
                },
                'daily': daily_stats[::-1]  # Reverse to show oldest first
            }
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@staff_required
@require_GET
def api_admin_users(request):
    """Get list of all users with their detection counts"""
    try:
        users = User.objects.annotate(
            detection_count=Count('detections')
        ).values(
            'id', 'username', 'email', 'is_active', 'is_staff',
            'date_joined', 'last_login', 'detection_count'
        ).order_by('-detection_count')
        
        return JsonResponse({
            'success': True,
            'users': list(users)
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@login_required
@staff_required
@require_POST
def api_admin_toggle_user(request, user_id):
    """Toggle user active status (enable/disable account)"""
    try:
        user = User.objects.get(id=user_id)
        
        # Prevent disabling self or other admins
        if user.id == request.user.id:
            return JsonResponse({'error': 'Cannot disable your own account'}, status=400)
        if user.is_staff:
            return JsonResponse({'error': 'Cannot disable admin accounts'}, status=400)
        
        user.is_active = not user.is_active
        user.save()
        
        return JsonResponse({
            'success': True,
            'user_id': user_id,
            'is_active': user.is_active,
            'message': f'User {"enabled" if user.is_active else "disabled"} successfully'
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@staff_required
@require_GET
def api_admin_user_history(request, user_id):
    """Get detection history for a specific user"""
    try:
        user = User.objects.get(id=user_id)
        history = DetectionHistory.objects.filter(user=user).order_by('-created_at')[:50]
        
        history_list = []
        for item in history:
            history_list.append({
                'id': item.id,
                'filename': item.filename,
                'fileType': item.file_type,
                'isReal': item.is_real,
                'confidence': item.confidence,
                'overallPrediction': item.overall_prediction,
                'framesAnalyzed': item.frames_analyzed,
                'createdAt': item.created_at.isoformat()
            })
        
        return JsonResponse({
            'success': True,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            },
            'history': history_list
        })
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@staff_required
@require_GET
def api_admin_export_users(request):
    """Export users data to CSV"""
    import csv
    
    try:
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="users_export.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['ID', 'Username', 'Email', 'Active', 'Staff', 'Date Joined', 'Detections Count'])
        
        users = User.objects.annotate(
            detection_count=Count('detections')
        ).values_list(
            'id', 'username', 'email', 'is_active', 'is_staff', 'date_joined', 'detection_count'
        )
        
        for user in users:
            writer.writerow(user)
        
        return response
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
