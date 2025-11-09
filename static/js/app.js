/**
 * ElderBot - Voice-First Chat Application
 * Features: Speech Recognition, Text-to-Speech, 3-Message Memory
 */

// Global state
let isListening = false;
let recognition = null;
let lastBotMessage = null;
let isSpeaking = false;

// Initialize Speech Recognition
function initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;
        
        recognition.onstart = function() {
            isListening = true;
            updateMicButton(true);
            showStatus('🎤 Listening... Speak now', 'info');
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('messageInput').value = transcript;
            showStatus('✓ Heard: "' + transcript + '"', 'success');
            
            // Auto-send after 1 second
            setTimeout(() => {
                sendMessage(transcript);
            }, 1000);
        };
        
        recognition.onerror = function(event) {
            isListening = false;
            updateMicButton(false);
            
            if (event.error === 'no-speech') {
                showStatus('❌ No speech detected. Please try again.', 'warning');
                speak('I didn\'t hear you. Please try again.');
            } else if (event.error === 'not-allowed') {
                showStatus('❌ Microphone access denied. Please enable it.', 'danger');
                speak('Please allow microphone access.');
            } else {
                showStatus('❌ Error: ' + event.error, 'danger');
                speak('Sorry, there was an error. Please try again.');
            }
        };
        
        recognition.onend = function() {
            isListening = false;
            updateMicButton(false);
        };
        
        return true;
    } else {
        showStatus('❌ Voice input not supported on this browser', 'danger');
        document.getElementById('micBtn').disabled = true;
        return false;
    }
}

// Text-to-Speech function (slow and clear for elderly)
function speak(text, rate = 0.75) {
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate; // Slow speed for clarity
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        
        utterance.onstart = function() {
            isSpeaking = true;
        };
        
        utterance.onend = function() {
            isSpeaking = false;
        };
        
        utterance.onerror = function(event) {
            console.error('Speech error:', event);
            isSpeaking = false;
        };
        
        window.speechSynthesis.speak(utterance);
    } else {
        console.warn('Text-to-speech not supported');
    }
}

// Send message to backend
async function sendMessage(message) {
    if (!message || message.trim() === '') {
        showStatus('⚠️ Please enter a message', 'warning');
        return;
    }
    
    // Show loading state
    showStatus('💭 Thinking...', 'info');
    disableInputs(true);
    
    // Add user message to chat immediately
    addMessageToChat(message, 'user');
    
    try {
        const response = await fetch('/api/send/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Add bot response to chat
            addMessageToChat(data.response, 'bot');
            lastBotMessage = data.response;
            
            // Speak the response automatically
            speak(data.response);
            
            showStatus('✓ Message sent', 'success');
            setTimeout(() => clearStatus(), 2000);
        } else {
            showStatus('❌ Error: ' + (data.error || 'Unknown error'), 'danger');
            speak('Sorry, I encountered an error. Please try again.');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showStatus('❌ Connection error. Please check your internet.', 'danger');
        speak('Sorry, I couldn\'t connect. Please check your internet.');
    } finally {
        disableInputs(false);
        document.getElementById('messageInput').value = '';
    }
}

// Add message to chat UI
function addMessageToChat(content, role) {
    const chatMessages = document.getElementById('chatMessages');
    
    // Remove welcome message if it exists
    const welcomeMessage = chatMessages.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    const messageWrapper = document.createElement('div');
    messageWrapper.className = `message-wrapper ${role}-message-wrapper`;
    
    const message = document.createElement('div');
    message.className = `message ${role}-message`;
    message.textContent = content;
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    const now = new Date();
    timeDiv.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    
    messageWrapper.appendChild(message);
    messageWrapper.appendChild(timeDiv);
    chatMessages.appendChild(messageWrapper);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Update microphone button state
function updateMicButton(listening) {
    const micBtn = document.getElementById('micBtn');
    const btnText = micBtn.querySelector('.btn-text');
    const btnIcon = micBtn.querySelector('.btn-icon-large');
    
    if (listening) {
        micBtn.classList.add('listening');
        btnText.textContent = 'Listening...';
        btnIcon.textContent = '🔴';
    } else {
        micBtn.classList.remove('listening');
        btnText.textContent = 'Speak';
        btnIcon.textContent = '🎤';
    }
}

// Show status message
function showStatus(message, type = 'info') {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message alert alert-${type} mt-2`;
    statusDiv.style.display = 'block';
}

// Clear status message
function clearStatus() {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.style.display = 'none';
}

// Disable/enable inputs during processing
function disableInputs(disabled) {
    document.getElementById('messageInput').disabled = disabled;
    document.getElementById('sendBtn').disabled = disabled;
    document.getElementById('micBtn').disabled = disabled || !recognition;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize speech recognition
    const speechSupported = initSpeechRecognition();
    
    // Send button
    document.getElementById('sendBtn').addEventListener('click', function() {
        const message = document.getElementById('messageInput').value;
        sendMessage(message);
    });
    
    // Enter key to send
    document.getElementById('messageInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const message = this.value;
            sendMessage(message);
        }
    });
    
    // Microphone button
    document.getElementById('micBtn').addEventListener('click', function() {
        if (!recognition) {
            showStatus('❌ Voice input not available', 'danger');
            return;
        }
        
        if (isListening) {
            recognition.stop();
        } else {
            try {
                recognition.start();
            } catch (error) {
                console.error('Recognition error:', error);
                showStatus('❌ Could not start voice input', 'danger');
            }
        }
    });
    
    // Repeat button
    document.getElementById('repeatBtn').addEventListener('click', async function() {
        if (lastBotMessage) {
            speak(lastBotMessage);
            showStatus('🔁 Repeating last message', 'info');
        } else {
            // Try to fetch last message from server
            try {
                const response = await fetch('/api/last/');
                const data = await response.json();
                
                if (data.success) {
                    lastBotMessage = data.response;
                    speak(data.response);
                    showStatus('🔁 Repeating last message', 'info');
                } else {
                    showStatus('⚠️ No previous message to repeat', 'warning');
                    speak('There is no previous message to repeat.');
                }
            } catch (error) {
                console.error('Error fetching last message:', error);
                showStatus('❌ Could not fetch last message', 'danger');
            }
        }
    });
    
    // Auto-scroll chat to bottom on load
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Speak welcome message if first visit
    const messages = document.querySelectorAll('.message');
    if (messages.length === 0) {
        setTimeout(() => {
            speak('Hello! I am ElderBot. You can tap the microphone to talk to me, or type your message.');
        }, 1000);
    }
});

// Stop speech when page unloads
window.addEventListener('beforeunload', function() {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
});
