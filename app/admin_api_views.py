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
from django.db.models import Count, Q
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_GET
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.core.files.storage import FileSystemStorage
from django.conf import settings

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
