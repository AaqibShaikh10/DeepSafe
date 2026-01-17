from django.conf import settings
from django.conf.urls.static import static
from django.urls import path
from django.http import JsonResponse
from . import api_views

# API info view for root URL
def api_info(request):
    return JsonResponse({
        'name': 'DeepSafe API',
        'version': '1.0',
        'message': 'Welcome to the DeepSafe Deepfake Detection API',
        'frontend': 'Please use the React frontend at http://localhost:5173',
        'endpoints': {
            'detect_video': '/api/detect (POST)',
            'detect_audio': '/api/detect/audio (POST)',
            'send_email': '/api/send-email (POST)',
            'history': '/api/history (GET)',
            'register': '/api/auth/register (POST)',
            'login': '/api/auth/login (POST)',
            'logout': '/api/auth/logout (POST)',
            'user': '/api/auth/user (GET)',
        }
    })

urlpatterns = [
    # API info at root
    path('', api_info, name='api_info'),
    
    # REST API endpoints for React frontend
    path('api/detect', api_views.api_detect, name='api_detect'),
    path('api/detect/audio', api_views.api_detect_audio, name='api_detect_audio'),
    path('api/send-email', api_views.api_send_email, name='api_send_email'),
    path('api/history', api_views.api_history, name='api_history'),
    path('api/auth/register', api_views.api_register, name='api_register'),
    path('api/auth/login', api_views.api_login, name='api_login'),
    path('api/auth/logout', api_views.api_logout, name='api_logout'),
    path('api/auth/user', api_views.api_user, name='api_user'),
    
    # Admin API endpoints
    path('api/admin/stats', api_views.api_admin_stats, name='api_admin_stats'),
    path('api/admin/users', api_views.api_admin_users, name='api_admin_users'),
    path('api/admin/users/<int:user_id>/toggle', api_views.api_admin_toggle_user, name='api_admin_toggle_user'),
    path('api/admin/users/<int:user_id>/history', api_views.api_admin_user_history, name='api_admin_user_history'),
    path('api/admin/export/users', api_views.api_admin_export_users, name='api_admin_export_users'),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
