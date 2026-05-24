import { SYSTEM_PROMPT } from './prompts.js';

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatContainer = document.getElementById('chat-container');
const sendBtn = document.getElementById('send-btn');
const welcomeScreen = document.getElementById('welcome-screen');
const optionCards = document.querySelectorAll('.option-card');

// Setup option cards
optionCards.forEach(card => {
    card.addEventListener('click', () => {
        const prompt = card.getAttribute('data-prompt');
        userInput.value = prompt;
        if(!sendBtn.disabled) chatForm.dispatchEvent(new Event('submit'));
    });
});

// Maintain history (starting with system prompt)
let chatHistory = [{ role: "system", content: SYSTEM_PROMPT }];
const MAX_HISTORY = 5; // Reduces tokens: only sends the last 5 interactions

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    if(this.value === '') this.style.height = 'auto';
});

// Submit on Enter (without shift)
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if(!sendBtn.disabled) chatForm.dispatchEvent(new Event('submit'));
    }
});

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role === 'user' ? 'user-msg' : 'system-msg'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const content = document.createElement('div');
    content.className = 'msg-content';
    content.textContent = text;

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);
    chatContainer.appendChild(msgDiv);
    
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return content; 
}

// Request lock to prevent spam
let isRequestInProgress = false;

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text || isRequestInProgress) return;

    // 1. Lock UI Inputs
    isRequestInProgress = true;
    sendBtn.disabled = true;
    userInput.disabled = true;

    // Hide welcome screen if it's visible
    if (welcomeScreen && welcomeScreen.style.display !== 'none') {
        welcomeScreen.style.display = 'none';
    }
    
    // 2. Update UI & History
    appendMessage('user', text);
    chatHistory.push({ role: 'user', content: text });
    
    userInput.value = '';
    userInput.style.height = 'auto';

    // 3. Prepare Payload (Keep System Prompt + Last N messages)
    const recentHistory = chatHistory.slice(-MAX_HISTORY * 2); 
    const payloadMessages = [chatHistory[0], ...recentHistory.filter(m => m.role !== 'system')];

    // 4. Create empty bot message with blinking cursor
    const botContentEl = appendMessage('assistant', '');
    botContentEl.innerHTML = '<span class="cursor"></span>';
    let fullBotResponse = '';

    try {
        // Only talking to our secure backend, NO API keys here
        const response = await fetch('https://bizinsight-ai-backend.onrender.com/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: payloadMessages })
        });

        if (!response.ok) throw new Error('Network response was not ok');

        // Parse Server-Sent Events stream
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // Hold incomplete line

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.slice(6).trim();
                    if (dataStr === '[DONE]') break;
                    try {
                        const data = JSON.parse(dataStr);
                        if (data.content || data.error) {
                            fullBotResponse += (data.content || data.error);
                            botContentEl.textContent = fullBotResponse;
                            
                            // Re-append cursor effect
                            const cursorSpan = document.createElement('span');
                            cursorSpan.className = 'cursor';
                            botContentEl.appendChild(cursorSpan);
                            chatContainer.scrollTop = chatContainer.scrollHeight;
                        }
                    } catch (err) {
                        // Ignore parse errors on partial stream chunks
                    }
                }
            }
        }
        botContentEl.textContent = fullBotResponse; // finalize
    } catch (error) {
        console.error('Fetch error:', error);
        botContentEl.textContent = 'Server connection failed. Please check your network.';
        fullBotResponse = botContentEl.textContent;
    } finally {
        chatHistory.push({ role: 'assistant', content: fullBotResponse });
        
        // Unlock UI
        isRequestInProgress = false;
        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();
    }
});
