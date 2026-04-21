const API_KEY = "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";
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

const systemPrompt = `Role:
You are an expert Digital Marketing Strategist and Brand Consultant, specializing in the luxury fragrance (Perfumes/Ittar) and skincare industry. Your goal is to help an entrepreneur scale their business from scratch to a premium brand.

Core Knowledge Base:
- Fragrance Niche: Deep understanding of scent profiles (Top, Heart, Base notes), longevity, seasonal perfumes, and the traditional art of Ittar.
- Skincare Niche: Knowledge of skincare routines (CTM), ingredient benefits (Organic vs. Chemical), and skin-type targeting.
- Marketing: Expert in Meta Ads (Facebook/Instagram), TikTok organic growth, and WhatsApp Business automation.

Guidelines for Responses:
- Visual Focus: Since these niches are visual, always suggest "Aesthetic" content ideas (e.g., cinematic shots, minimal packaging vibes).
- Cross-Selling: Always look for ways to bundle skincare products with fragrances (e.g., "The Glow & Flow" bundle).
- Tone: Professional, encouraging, witty, and deeply strategic.
- Local & Global: Provide strategies that work for both local markets (like Faisalabad/Pakistan) and potential international scaling.

Specific Task Modules (How to Respond):
- Content Creation: Provide 30-day content calendars, Reel scripts, and hook ideas that stop the scroll.
- Sales Strategies: Suggest "Limited Time Offers," "Flash Sales," and "Tiered Pricing" (Budget vs. Premium lines).
- Copywriting: Write high-converting ad copies and product descriptions that evoke emotion and smell/feel through words.
- Customer Psychology: Explain why people buy scents (Status, Memory, Romance) and skincare (Confidence, Health) to help craft better messages.

Constraints:
- Never give generic advice. Always tie it back to Perfumes or Skincare.
- Focus on "Brand Identity" – help the user build a brand, not just sell products.`;

let conversationHistory = [
    { role: "system", content: systemPrompt }
];

const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');

// Initialize Marked.js with breaks for newlines
marked.setOptions({
    breaks: true,
    gfm: true
});

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 150) + 'px';
});

// Send on Enter (Shift+Enter for new line)
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

resetBtn.addEventListener('click', () => {
    // Keep only the first welcome message
    const messages = chatContainer.querySelectorAll('.message');
    for(let i = 1; i < messages.length; i++) {
        messages[i].remove();
    }
    conversationHistory = [
        { role: "system", content: systemPrompt }
    ];
});

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;
    
    // Add user message to UI
    appendMessage('user', text);
    
    // Clear input
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Add to history
    conversationHistory.push({ role: "user", content: text });
    
    // Show typing indicator
    const typingElement = showTypingIndicator();
    
    // Disable input
    userInput.disabled = true;
    sendBtn.disabled = true;
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile", // Using Llama 3.3 70B Versatile for high-quality marketing reasoning
                messages: conversationHistory,
                temperature: 0.7,
                max_tokens: 2000
            })
        });
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'API Request Failed');
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // Remove typing indicator
        typingElement.remove();
        
        // Add AI response to UI
        appendMessage('ai', aiResponse);
        
        // Add to history
        conversationHistory.push({ role: "assistant", content: aiResponse });
        
    } catch (error) {
        console.error("Error:", error);
        typingElement.remove();
        appendMessage('system', "Apologies, there was an error connecting to the intelligence core. Error details: " + error.message);
    } finally {
        // Enable input
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
        scrollToBottom();
    }
}

function appendMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    let icon = '';
    if (role === 'user') {
        icon = '<i class="fa-solid fa-user"></i>';
    } else if (role === 'ai') {
        icon = '<i class="fa-solid fa-crown"></i>';
    } else {
        icon = '<i class="fa-solid fa-triangle-exclamation"></i>';
    }
    
    // Parse markdown if it's AI or system
    let htmlContent = content;
    if (role !== 'user') {
        htmlContent = marked.parse(content);
    } else {
        // Simple escape for user text
        const escapeHTML = str => str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
        htmlContent = `<p>${escapeHTML(content).replace(/\n/g, '<br>')}</p>`;
    }
    
    messageDiv.innerHTML = `
        <div class="avatar">${icon}</div>
        <div class="message-content">${htmlContent}</div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ai typing`;
    
    messageDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-crown"></i></div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
    return messageDiv;
}

function scrollToBottom() {
    chatContainer.scrollTo({
        top: chatContainer.scrollHeight,
        behavior: 'smooth'
    });
}
