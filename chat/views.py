from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.conf import settings
import google.generativeai as genai
import json
import uuid
import re

from .models import ChatSession, Message


def clean_markdown_formatting(text):
    """
    Remove markdown formatting like **, *, __, etc. for clean speech output.
    This ensures the text-to-speech doesn't say "asterisk" or other formatting.
    """
    # Remove bold (**text** or __text__)
    text = re.sub(r'\*\*([^\*]+)\*\*', r'\1', text)
    text = re.sub(r'__([^_]+)__', r'\1', text)
    
    # Remove italic (*text* or _text_)
    text = re.sub(r'\*([^\*]+)\*', r'\1', text)
    text = re.sub(r'_([^_]+)_', r'\1', text)
    
    # Remove remaining standalone asterisks and underscores
    text = re.sub(r'\*+', '', text)
    text = re.sub(r'_+', '', text)
    
    # Remove markdown headers (# ## ###)
    text = re.sub(r'^#+\s+', '', text, flags=re.MULTILINE)
    
    # Clean up any double spaces created by removal
    text = re.sub(r'\s+', ' ', text)
    
    return text.strip()


# Configure Gemini AI
genai.configure(api_key=settings.GEMINI_API_KEY)


def chat_view(request):
    """
    Main chat interface view.
    Creates or retrieves session based on browser session.
    """
    # Get or create session_id
    if 'session_id' not in request.session:
        request.session['session_id'] = str(uuid.uuid4())
    
    session_id = request.session['session_id']
    
    # Get or create ChatSession
    chat_session, created = ChatSession.objects.get_or_create(session_id=session_id)
    
    # Get all messages for this session
    messages = chat_session.messages.all()
    
    context = {
        'messages': messages,
        'session_id': session_id,
    }
    
    return render(request, 'chat/chat.html', context)


@csrf_exempt
@require_http_methods(["POST"])
def send_message(request):
    """
    API endpoint to send a message and get bot response.
    Maintains 3-message memory for context.
    """
    try:
        data = json.loads(request.body)
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return JsonResponse({'error': 'Message cannot be empty'}, status=400)
        
        # Get or create session
        if 'session_id' not in request.session:
            request.session['session_id'] = str(uuid.uuid4())
        
        session_id = request.session['session_id']
        chat_session, created = ChatSession.objects.get_or_create(session_id=session_id)
        
        # Save user message
        Message.objects.create(
            session=chat_session,
            role='user',
            content=user_message
        )
        
        # Get recent messages for context (3-message memory)
        recent_messages = chat_session.get_recent_messages(limit=3)
        
        # Build conversation context
        conversation_history = []
        for msg in recent_messages[:-1]:  # Exclude the message we just added
            conversation_history.append({
                'role': 'user' if msg.role == 'user' else 'model',
                'parts': [msg.content]
            })
        
        # Configure Gemini model (using correct model name with models/ prefix)
        model = genai.GenerativeModel('models/gemini-2.5-flash')
        
        # System prompt for elderly-friendly responses
        system_prompt = """You are ElderBot, a friendly and patient assistant designed for elderly users. 
        
        IMPORTANT: Do NOT use any markdown formatting (no **, *, __, etc.) in your responses.
        Write in plain text only as your responses will be read aloud.
        
        Keep your responses:
        - Short and clear (2-3 sentences max)
        - Simple language, no jargon
        - Warm and encouraging tone
        - Direct and helpful
        - Plain text only (no asterisks, underscores, or formatting symbols)
        
        Remember: The user may have limited tech skills, so be extra patient and clear.
        Your response will be spoken aloud, so avoid any special characters or formatting."""
        
        # Generate response
        if conversation_history:
            # Continue conversation with history
            chat = model.start_chat(history=conversation_history)
            response = chat.send_message(user_message)
        else:
            # First message - include system prompt
            full_prompt = f"{system_prompt}\n\nUser: {user_message}"
            response = model.generate_content(full_prompt)
        
        bot_response = response.text
        
        # Clean markdown formatting from response for better speech output
        bot_response_clean = clean_markdown_formatting(bot_response)
        
        # Save bot response (cleaned version)
        bot_message = Message.objects.create(
            session=chat_session,
            role='bot',
            content=bot_response_clean
        )
        
        return JsonResponse({
            'success': True,
            'response': bot_response_clean,
            'message_id': bot_message.id
        })
        
    except Exception as e:
        return JsonResponse({
            'error': f'An error occurred: {str(e)}'
        }, status=500)


@require_http_methods(["GET"])
def get_last_message(request):
    """
    API endpoint to retrieve the last bot message for repeat functionality.
    """
    try:
        if 'session_id' not in request.session:
            return JsonResponse({'error': 'No active session'}, status=404)
        
        session_id = request.session['session_id']
        chat_session = ChatSession.objects.get(session_id=session_id)
        
        last_bot_message = chat_session.messages.filter(role='bot').last()
        
        if last_bot_message:
            return JsonResponse({
                'success': True,
                'response': last_bot_message.content
            })
        else:
            return JsonResponse({'error': 'No previous message found'}, status=404)
            
    except ChatSession.DoesNotExist:
        return JsonResponse({'error': 'Session not found'}, status=404)
    except Exception as e:
        return JsonResponse({
            'error': f'An error occurred: {str(e)}'
        }, status=500)
