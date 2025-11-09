from django.db import models
import uuid


class ChatSession(models.Model):
    """
    Represents a user's chat session.
    Anonymous - identified only by session_id.
    """
    session_id = models.CharField(max_length=100, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"Session {self.session_id[:8]}..."

    def get_recent_messages(self, limit=3):
        """Get the last N messages for context (3-message memory)"""
        return self.messages.order_by('-created_at')[:limit][::-1]


class Message(models.Model):
    """
    Represents a single message in the chat.
    """
    ROLE_CHOICES = [
        ('user', 'User'),
        ('bot', 'Bot'),
    ]

    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.role}: {self.content[:50]}..."
