from django.db import models
from django.utils import timezone
from django.contrib.auth.models import User


class Email(models.Model):
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class Feedback(models.Model):
    RATING_CHOICES = [
        (1, '1 Star'),
        (2, '2 Stars'),
        (3, '3 Stars'),
        (4, '4 Stars'),
        (5, '5 Stars'),
    ]
    
    rating = models.PositiveSmallIntegerField(choices=RATING_CHOICES)
    comment = models.TextField(blank=True, null=True)
    page_url = models.URLField()
    created_at = models.DateTimeField(default=timezone.now)
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    
    def __str__(self):
        return f"Feedback ({self.rating} stars)"


class DetectionHistory(models.Model):
    """Stores detection history for authenticated users"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='detections')
    filename = models.CharField(max_length=255)
    file_type = models.CharField(max_length=50, default='video')
    
    # Detection results
    is_real = models.BooleanField()
    confidence = models.FloatField()
    overall_prediction = models.CharField(max_length=10)  # 'Real' or 'Fake'
    
    # Frame analysis details
    frames_analyzed = models.IntegerField(default=0)
    real_frames = models.IntegerField(default=0)
    fake_frames = models.IntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Detection Histories'
    
    def __str__(self):
        return f"{self.filename} - {self.overall_prediction} ({self.confidence}%)"