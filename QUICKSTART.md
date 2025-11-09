# ElderBot - Quick Start Guide

## 🚀 YOU'RE ALMOST READY!

The ElderBot application has been set up successfully. Follow these final steps to get it running:

## ⚡ Step 1: Get Your Gemini API Key

1. Go to: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key

## 🔑 Step 2: Add Your API Key

Edit the `.env` file in this directory and add your API key:

```bash
nano .env
```

Replace this line:
```
GEMINI_API_KEY=
```

With:
```
GEMINI_API_KEY=your_actual_api_key_here
```

Save and exit (Ctrl+X, then Y, then Enter)

## 🎯 Step 3: Run the Server

```bash
# Activate the virtual environment (if not already active)
source .venv/bin/activate

# Run the development server
python manage.py runserver
```

## 🌐 Step 4: Open in Browser

Visit: **http://127.0.0.1:8000/**

## ✅ What You Should See

- 🤖 ElderBot header with "Talk to me" subtitle
- Welcome message with instructions
- Three buttons: Send, Speak (🎤), and Repeat (🔁)
- Large, clear text that's easy to read
- Clean, accessible interface

## 🎤 Testing Voice Features

### On Desktop:
1. Open in Chrome or Edge (best support)
2. Click the green "Speak" button
3. Allow microphone access when prompted
4. Speak clearly: "Hello, how are you?"
5. Listen to the bot's voice response

### On Mobile:
1. Open in Chrome (Android) or Safari (iOS)
2. Same steps as desktop
3. Tap the large Speak button
4. Works great on phones!

## 🐛 Troubleshooting

### If you see "GEMINI_API_KEY not found":
- Check that `.env` file exists
- Verify your API key is set correctly
- Restart the server: Ctrl+C, then `python manage.py runserver` again

### If voice doesn't work:
- Use Chrome, Safari, or Edge (Firefox doesn't support voice input)
- Check browser permissions for microphone
- Make sure you're on HTTPS in production (HTTP works for localhost)

### If nothing appears:
- Check terminal for errors
- Try: `python manage.py collectstatic --noinput`
- Clear browser cache and reload

## 🎨 Optional: Create Admin User

To access the Django admin panel and view chat logs:

```bash
python manage.py createsuperuser
```

Then visit: http://127.0.0.1:8000/admin/

## 📱 Mobile Testing

To test on your phone:
1. Find your computer's local IP: `hostname -I`
2. In settings.py, add your IP to ALLOWED_HOSTS
3. Visit: http://YOUR_IP:8000/ from your phone

## 🎉 You're Done!

Everything is set up and ready to go. Enjoy building with ElderBot!

## 📚 Next Steps

- Read the full README.md for deployment options
- Customize the UI in static/css/style.css
- Adjust voice speed in static/js/app.js
- Add new features!

## 💡 Tips

- Voice works best in quiet environments
- Speak clearly and at normal pace
- The bot remembers your last 3 messages
- Use the Repeat button if you missed something

---

**Need Help?** Check the README.md or Django logs in the terminal.
