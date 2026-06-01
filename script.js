/* ============================================
   STATE MANAGEMENT
   ============================================ */
let appState = {
    uploadedDocuments: [],
    queriesProcessed: 0,
    currentTheme: localStorage.getItem('theme') || 'dark',
    chatHistory: [],
    knowledgeSources: 0
};

/* ============================================
   DOM ELEMENTS
   ============================================ */
const themeToggle = document.getElementById('themeToggle');
const uploadBtn = document.getElementById('uploadBtn');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadedDocuments = document.getElementById('uploadedDocuments');
const insightsContainer = document.getElementById('insightsContainer');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const docsIndexed = document.getElementById('docsIndexed');
const queriesProcessed = document.getElementById('queriesProcessed');
const knowledgeSources = document.getElementById('knowledgeSources');

/* ============================================
   AI RESPONSES
   ============================================ */
const aiResponses = [
    "I identified the best matches in your indexed content and prepared a concise answer for you.",
    "The retrieval engine located highly relevant information related to your query.",
    "I analyzed the available knowledge sources and generated a contextual response.",
    "The AI assistant successfully processed your request using the indexed knowledge base.",
    "Relevant information was retrieved and synthesized into a concise answer."
];

const documentIcons = {
    pdf: '📄',
    docx: '📋',
    doc: '📋',
    txt: '📝',
    default: '📎'
};

/* ============================================
   INITIALIZATION
   ============================================ */
function initializeApp() {
    applyTheme(appState.currentTheme);
    setupEventListeners();
    loadInitialChat();
}

/* ============================================
   THEME MANAGEMENT
   ============================================ */
function applyTheme(theme) {
    appState.currentTheme = theme;
    localStorage.setItem('theme', theme);
    
    if (theme === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode');
    }
}

function toggleTheme() {
    const newTheme = appState.currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

/* ============================================
   EVENT LISTENERS
   ============================================ */
function setupEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // File upload
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Chat
    sendBtn.addEventListener('click', (e) => {
        e.preventDefault();
        sendMessage();
    });
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

/* ============================================
   FILE UPLOAD
   ============================================ */
function handleFileUpload(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.style.background = 'rgba(59, 130, 246, 0.15)';
    uploadArea.style.borderColor = '#3B82F6';
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.style.background = 'rgba(59, 130, 246, 0.05)';
    uploadArea.style.borderColor = 'var(--border-medium)';
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.style.background = 'rgba(59, 130, 246, 0.05)';
    uploadArea.style.borderColor = 'var(--border-medium)';
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
}

function processFiles(files) {
    files.forEach(file => {
        const fileExt = file.name.split('.').pop().toLowerCase();
        const validExt = ['pdf', 'docx', 'doc', 'txt'];
        
        if (validExt.includes(fileExt)) {
            const doc = {
                id: Date.now() + Math.random(),
                name: file.name,
                type: fileExt,
                uploadedAt: new Date(),
                size: file.size,
                readinessScore: Math.floor(70 + Math.random() * 25)
            };
            
            appState.uploadedDocuments.push(doc);
        }
    });
    
    fileInput.value = '';
    updateStatistics();
    renderUploadedDocuments();
    renderDocumentInsights();
}

function renderUploadedDocuments() {
    uploadedDocuments.innerHTML = '';
    
    appState.uploadedDocuments.forEach(doc => {
        const fileExt = doc.type.toLowerCase();
        const icon = documentIcons[fileExt] || documentIcons.default;
        
        const docCard = document.createElement('div');
        docCard.className = 'document-card';
        docCard.innerHTML = `
            <div class="document-icon">${icon}</div>
            <div class="document-info">
                <div class="document-name">${doc.name}</div>
                <div class="document-time">${formatDate(doc.uploadedAt)}</div>
            </div>
            <div class="indexed-badge">Indexed</div>
        `;
        
        uploadedDocuments.appendChild(docCard);
    });
}

function renderDocumentInsights() {
    insightsContainer.innerHTML = '';
    
    appState.uploadedDocuments.slice(0, 5).forEach(doc => {
        const insight = document.createElement('div');
        insight.className = 'insight-card';
        insight.innerHTML = `
            <div class="insight-name">${doc.name}</div>
            <div class="insight-score">AI Readiness: ${doc.readinessScore}%</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${doc.readinessScore}%"></div>
            </div>
        `;
        
        insightsContainer.appendChild(insight);
    });
}

/* ============================================
   STATISTICS
   ============================================ */
function updateStatistics() {
    docsIndexed.textContent = appState.uploadedDocuments.length;
    queriesProcessed.textContent = appState.queriesProcessed;
    knowledgeSources.textContent = Math.max(appState.uploadedDocuments.length, 0);
}

/* ============================================
   CHAT FUNCTIONALITY
   ============================================ */
function loadInitialChat() {
    // Welcome message is already in HTML, no action needed
    // The welcome message is displayed by default
}

function sendMessage(messageText = null) {
    let message = '';
    
    if (messageText) {
        message = String(messageText).trim();
    } else {
        message = (chatInput && chatInput.value ? String(chatInput.value) : '').trim();
    }
    
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    appState.queriesProcessed++;
    updateStatistics();
    
    chatInput.value = '';
    
    // Show typing indicator and generate response
    showTypingIndicator();
    
    // Simulate AI processing delay
    setTimeout(() => {
        const response = aiResponses[Math.floor(Math.random() * aiResponses.length)];
        removeTypingIndicator();
        addMessage(response, 'ai');
    }, 1000 + Math.random() * 500);
}

function addMessage(content, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message fade-in`;
    
    if (sender === 'ai') {
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar ai-avatar';
        avatarDiv.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"></path>
                <circle cx="12" cy="8" r="1.5"></circle>
                <path d="M9.5 15s.75 2 2.5 2 2.5-2 2.5-2"></path>
                <path d="M8 12h1"></path>
                <path d="M15 12h1"></path>
            </svg>
        `;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = `
            <p>${content}</p>
            <span class="message-time">${formatTime(new Date())}</span>
        `;
        
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
    } else {
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = `
            <p>${escapeHtml(content)}</p>
            <span class="message-time">${formatTime(new Date())}</span>
        `;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar user-avatar';
        avatarDiv.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
            </svg>
        `;
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(avatarDiv);
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai-message';
    messageDiv.id = 'typing-indicator';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar ai-avatar';
    avatarDiv.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"></path>
            <circle cx="12" cy="8" r="1.5"></circle>
            <path d="M9.5 15s.75 2 2.5 2 2.5-2 2.5-2"></path>
            <path d="M8 12h1"></path>
            <path d="M15 12h1"></path>
        </svg>
    `;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = `
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */
function formatDate(date) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/* ============================================
   INITIALIZE APP ON LOAD
   ============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
