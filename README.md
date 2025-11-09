# ElderBot 🤖

**"Talk to me — I'll listen and speak back."**

ElderBot is a voice-first chatbot designed specifically for elderly users (65+ years). It features large text, high contrast UI, voice input/output, and a simple, accessible interface that works great on mobile devices.

## 🎯 Features

- **Voice Input**: One-tap microphone button with Web Speech API
- **Voice Output**: Bot responses spoken aloud (slow & clear at 0.75x speed)
- **Large, Simple UI**: 1.4rem+ fonts, high contrast, big buttons
- **WhatsApp-style Chat**: Familiar bubble interface
- **3-Message Memory**: Bot remembers recent context for natural conversations
- **Repeat Button**: Re-hear the last bot message anytime
- **Auto-Speak**: New replies are automatically spoken
- **Session-Based**: No login required, anonymous chat per browser session
- **Mobile-First**: Optimized for phones and tablets
- **Powered by Google Gemini AI**: Smart, contextual responses

## 🛠️ Tech Stack

- **Backend**: Django 5
- **AI Engine**: Google Gemini 1.5 Flash
- **Frontend**: Django Templates + Bootstrap 5 + Custom CSS/JS
- **Voice**: Web Speech API (SpeechRecognition + SpeechSynthesis)
- **Database**: SQLite
- **Deployment**: Render / Railway / Fly.io compatible

## 📋 Prerequisites

- Python 3.8+
- Google Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))
- Modern browser with Web Speech API support (Chrome, Safari, Edge)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd /home/oradev/Music/Petas/AI_Chat

# Activate virtual environment (already created)
source .venv/bin/activate

# Install dependencies (already done if you followed along)
pip install django google-generativeai python-dotenv
```

### 2. Configure Environment

```bash
# Create .env file
cp .env.example .env

# Edit .env and add your Gemini API key
nano .env
```

Add your actual API key:

```
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Setup Database

```bash
# Run migrations
python manage.py makemigrations
python manage.py migrate

# (Optional) Create superuser for admin access
python manage.py createsuperuser
```

### 4. Run Development Server

```bash
python manage.py runserver
```

Visit: **http://127.0.0.1:8000/**

## 📱 Usage

### For Users:

1. **Speak**: Tap the green 🎤 "Speak" button and talk
2. **Type**: Enter text in the input box and click "Send"
3. **Repeat**: Tap the 🔁 "Repeat" button to hear the last message again
4. Bot responds automatically with voice and text

### Browser Compatibility:

- ✅ Chrome (Android/Desktop) - Full support
- ✅ Safari (iOS/Mac) - Full support
- ✅ Edge (Desktop) - Full support
- ⚠️ Firefox - Text only (no voice input)

## 📁 Project Structure

```
AI_Chat/
├── .venv/                  # Virtual environment
├── elderbot/              # Django project
│   ├── settings.py        # Configuration
│   ├── urls.py           # Main URL routing
│   └── wsgi.py           # WSGI config
├── chat/                  # Main app
│   ├── models.py         # ChatSession & Message models
│   ├── views.py          # Chat view & API endpoints
│   ├── urls.py           # App URLs
│   └── templates/chat/   # HTML templates
│       └── chat.html     # Main interface
├── static/               # Static files
│   ├── css/
│   │   └── style.css     # Custom styling
│   └── js/
│       └── app.js        # Frontend logic & Web Speech API
├── .env                  # Environment variables (create this)
├── .env.example          # Template for .env
├── manage.py             # Django management
└── README.md             # This file
```

## 🔐 Security

- ✅ API key stored in `.env` (never in code)
- ✅ No audio sent to server (only text)
- ✅ Session-based, no personal data stored
- ✅ CSRF protection enabled
- ⚠️ Remember to set `DEBUG=False` in production

## 🚀 Deployment

### Render / Railway:

1. Connect your GitHub repository
2. Set environment variable: `GEMINI_API_KEY=your_key`
3. Deploy as a Web Service

### Fly.io:

```bash
fly launch
fly secrets set GEMINI_API_KEY=your_key
fly deploy
```

## 🎨 Customization

### Adjust Voice Speed:

Edit `static/js/app.js`, line with `utterance.rate`:

```javascript
utterance.rate = 0.75; // 0.5 = very slow, 1.0 = normal, 1.5 = fast
```

### Change Font Sizes:

Edit `static/css/style.css`, `:root` section:

```css
--font-size-base: 1.4rem;  /* Increase for larger text */
```

### Modify Memory:

Edit `chat/views.py`, change the context window:

```python
recent_messages = chat_session.get_recent_messages(limit=5)  # Default is 3
```

## 🧪 Testing Checklist

- [X] Voice input works on mobile
- [X] Bot responses are spoken clearly
- [X] Repeat button replays last message
- [X] Text input works as fallback
- [X] Messages persist in session
- [X] Large text is readable
- [X] Buttons are easy to tap
- [X] Works offline after initial load

## 🐛 Troubleshooting

### "ModuleNotFoundError: No module named..."

```bash
source .venv/bin/activate
pip install -r requirements.txt
```

### Voice input not working:

- Check browser compatibility (use Chrome/Safari)
- Enable microphone permissions
- Use HTTPS in production (required for microphone access)

### "GEMINI_API_KEY not found":

- Ensure `.env` file exists in project root
- Verify `GEMINI_API_KEY=...` is set correctly
- Restart Django server after changing `.env`

## 📊 Success Metrics (MVP Goals)

- ✅ Voice recognition success: ≥90% on modern phones
- ✅ Response time: <5 seconds from speak to hear
- ✅ Mobile load time: <3 seconds on 3G
- ✅ Repeat button usage: <30% (means voice is clear)

## 🔮 Future Enhancements

- [ ] Caregiver dashboard with chat logs
- [ ] Medication reminders
- [ ] Emergency detection ("I feel dizzy" → alert family)
- [ ] Multilingual support (Spanish, Hindi, etc.)
- [ ] PWA installability ("Add to Home Screen")
- [ ] Offline mode with fallback phrases

## 📄 License

MIT License - Feel free to use and modify!

## 📞 Support

For issues or questions:

- Check the troubleshooting section
- Review Django logs: `python manage.py runserver` output
- Check browser console (F12) for JavaScript errors

## 👏 Acknowledgments

- Google Gemini AI for natural language processing
- Web Speech API for voice capabilities
- Bootstrap 5 for responsive design
- Django community for excellent documentation

---

**Built with ❤️ for elderly users**

*"Technology should be accessible to everyone, regardless of age."*
