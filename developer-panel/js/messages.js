// Messages Page Functionality
class MessagesPage {
    constructor() {
        this.auth = developerAuth;
        this.conversations = [];
        this.currentConversation = null;
        this.messages = [];
        this.clients = [];
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadConversations();
        await this.loadClients();
        this.setupEventListeners();
    }

    async loadConversations() {
        try {
            // Mock conversations data
            this.conversations = [
                {
                    id: '1',
                    client: {
                        name: 'Tech Solutions Inc.',
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=client1',
                        project: 'E-commerce Website'
                    },
                    lastMessage: 'Can we schedule a call tomorrow?',
                    timestamp: '2024-01-15T10:30:00Z',
                    unread: 2,
                    isOnline: true
                },
                {
                    id: '2',
                    client: {
                        name: 'Startup Innovations',
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=client2',
                        project: 'Mobile App Development'
                    },
                    lastMessage: 'The design looks great!',
                    timestamp: '2024-01-14T16:45:00Z',
                    unread: 0,
                    isOnline: false
                },
                {
                    id: '3',
                    client: {
                        name: 'Global Enterprises',
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=client3',
                        project: 'API Integration'
                    },
                    lastMessage: 'I have sent the requirements document',
                    timestamp: '2024-01-13T09:15:00Z',
                    unread: 1,
                    isOnline: true
                }
            ];

            this.renderConversations();

        } catch (error) {
            console.error('Error loading conversations:', error);
            this.showError('Failed to load conversations');
        }
    }

    async loadClients() {
        try {
            // Mock clients data
            this.clients = [
                { id: '1', name: 'Tech Solutions Inc.', projects: ['E-commerce Website'] },
                { id: '2', name: 'Startup Innovations', projects: ['Mobile App Development'] },
                { id: '3', name: 'Global Enterprises', projects: ['API Integration'] },
                { id: '4', name: 'Digital Creations', projects: ['Website Redesign'] }
            ];

            this.renderClientOptions();

        } catch (error) {
            console.error('Error loading clients:', error);
        }
    }

    renderConversations() {
        const conversationsList = document.getElementById('conversationsList');
        if (!conversationsList) return;

        conversationsList.innerHTML = this.conversations.map(conversation => `
            <div class="conversation-item ${this.currentConversation?.id === conversation.id ? 'active' : ''}" 
                 onclick="messagesPage.selectConversation('${conversation.id}')">
                <div class="conversation-avatar ${conversation.client.isOnline ? 'online' : ''}">
                    <img src="${conversation.client.avatar}" alt="${conversation.client.name}">
                </div>
                <div class="conversation-details">
                    <div class="conversation-header">
                        <h4>${this.escapeHtml(conversation.client.name)}</h4>
                        <span class="conversation-time">${this.formatTime(conversation.timestamp)}</span>
                    </div>
                    <p class="conversation-preview">${this.escapeHtml(conversation.lastMessage)}</p>
                    <div class="conversation-meta">
                        <span class="project-badge">${conversation.client.project}</span>
                        ${conversation.unread > 0 ? `
                            <span class="unread-badge">${conversation.unread}</span>
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderClientOptions() {
        const clientSelect = document.getElementById('clientSelect');
        if (!clientSelect) return;

        clientSelect.innerHTML = '<option value="">Choose a client...</option>' +
            this.clients.map(client => `
                <option value="${client.id}">${this.escapeHtml(client.name)}</option>
            `).join('');
    }

    async selectConversation(conversationId) {
        this.currentConversation = this.conversations.find(c => c.id === conversationId);
        if (!this.currentConversation) return;

        // Mark as read
        this.currentConversation.unread = 0;
        this.renderConversations();

        await this.loadMessages(conversationId);
        this.showChatArea();
    }

    async loadMessages(conversationId) {
        try {
            // Mock messages data
            this.messages = [
                {
                    id: '1',
                    sender: 'client',
                    content: 'Hi! I wanted to discuss the project requirements.',
                    timestamp: '2024-01-15T10:00:00Z',
                    read: true
                },
                {
                    id: '2',
                    sender: 'developer',
                    content: 'Sure, I\'m available. What would you like to discuss?',
                    timestamp: '2024-01-15T10:05:00Z',
                    read: true
                },
                {
                    id: '3',
                    sender: 'client',
                    content: 'We need to add a payment gateway integration. Is that something you can handle?',
                    timestamp: '2024-01-15T10:10:00Z',
                    read: true
                },
                {
                    id: '4',
                    sender: 'developer',
                    content: 'Yes, I have experience with multiple payment gateways including Stripe and Razorpay.',
                    timestamp: '2024-01-15T10:15:00Z',
                    read: true
                },
                {
                    id: '5',
                    sender: 'client',
                    content: 'Great! Can we schedule a call tomorrow to discuss the details?',
                    timestamp: '2024-01-15T10:30:00Z',
                    read: false
                }
            ];

            this.renderMessages();

        } catch (error) {
            console.error('Error loading messages:', error);
            this.showError('Failed to load messages');
        }
    }

    renderMessages() {
        const chatMessages = document.getElementById('chatMessages');
        const chatHeader = document.getElementById('chatHeader');
        const chatInput = document.getElementById('chatInput');

        if (!chatMessages || !chatHeader || !chatInput) return;

        // Update chat header
        chatHeader.innerHTML = `
            <div class="active-chat-header">
                <div class="chat-client-info">
                    <div class="client-avatar ${this.currentConversation.client.isOnline ? 'online' : ''}">
                        <img src="${this.currentConversation.client.avatar}" alt="${this.currentConversation.client.name}">
                    </div>
                    <div class="client-details">
                        <h4>${this.escapeHtml(this.currentConversation.client.name)}</h4>
                        <span class="client-status">${this.currentConversation.client.isOnline ? 'Online' : 'Offline'}</span>
                        <span class="project-name">${this.currentConversation.client.project}</span>
                    </div>
                </div>
                <div class="chat-actions">
                    <button class="btn-action" onclick="messagesPage.makeVoiceCall()">
                        <i class="fas fa-phone"></i>
                    </button>
                    <button class="btn-action" onclick="messagesPage.makeVideoCall()">
                        <i class="fas fa-video"></i>
                    </button>
                    <button class="btn-action" onclick="messagesPage.viewProjectDetails()">
                        <i class="fas fa-info-circle"></i>
                    </button>
                </div>
            </div>
        `;

        // Render messages
        chatMessages.innerHTML = this.messages.map(message => `
            <div class="message ${message.sender === 'developer' ? 'sent' : 'received'}">
                <div class="message-content">
                    <p>${this.escapeHtml(message.content)}</p>
                    <span class="message-time">${this.formatTime(message.timestamp)}</span>
                    ${message.sender === 'developer' ? `
                        <div class="message-status">
                            <i class="fas fa-${message.read ? 'check-double' : 'check'}"></i>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');

        // Show chat area
        chatMessages.style.display = 'block';
        chatInput.style.display = 'block';

        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    showChatArea() {
        const chatPlaceholder = document.querySelector('.chat-placeholder');
        if (chatPlaceholder) {
            chatPlaceholder.style.display = 'none';
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const content = messageInput.value.trim();

        if (!content) return;

        try {
            // Create new message
            const newMessage = {
                id: Date.now().toString(),
                sender: 'developer',
                content: content,
                timestamp: new Date().toISOString(),
                read: false
            };

            this.messages.push(newMessage);
            this.renderMessages();

            // Clear input
            messageInput.value = '';

            // Simulate reply
            setTimeout(() => {
                const replyMessage = {
                    id: (Date.now() + 1).toString(),
                    sender: 'client',
                    content: 'Thanks for your message. I\'ll get back to you soon.',
                    timestamp: new Date().toISOString(),
                    read: true
                };
                this.messages.push(replyMessage);
                this.renderMessages();
            }, 2000);

        } catch (error) {
            console.error('Error sending message:', error);
            this.showError('Failed to send message');
        }
    }

    startNewConversation() {
        document.getElementById('newConversationModal').style.display = 'block';
    }

    closeNewConversationModal() {
        document.getElementById('newConversationModal').style.display = 'none';
    }

    async createConversation() {
        const clientSelect = document.getElementById('clientSelect');
        const projectSelect = document.getElementById('projectSelect');

        const clientId = clientSelect.value;
        const projectId = projectSelect.value;

        if (!clientId) {
            this.showError('Please select a client');
            return;
        }

        try {
            const client = this.clients.find(c => c.id === clientId);
            
            // Create new conversation
            const newConversation = {
                id: Date.now().toString(),
                client: {
                    name: client.name,
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=client${clientId}`,
                    project: projectId ? 'Selected Project' : 'General Discussion',
                    isOnline: true
                },
                lastMessage: 'Conversation started',
                timestamp: new Date().toISOString(),
                unread: 0
            };

            this.conversations.unshift(newConversation);
            this.renderConversations();
            this.closeNewConversationModal();

            this.showSuccess('Conversation started successfully');

        } catch (error) {
            console.error('Error creating conversation:', error);
            this.showError('Failed to create conversation');
        }
    }

    makeVoiceCall() {
        alert('Initiating voice call...');
    }

    makeVideoCall() {
        alert('Initiating video call...');
    }

    viewProjectDetails() {
        if (this.currentConversation) {
            alert(`Viewing project details for: ${this.currentConversation.client.project}`);
        }
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 24 * 60 * 60 * 1000) {
            return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        }
    }

    escapeHtml(unsafe) {
        return unsafe
            ?.replace(/&/g, "&amp;")
            ?.replace(/</g, "&lt;")
            ?.replace(/>/g, "&gt;")
            ?.replace(/"/g, "&quot;")
            ?.replace(/'/g, "&#039;") || '';
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }

    setupEventListeners() {
        // Message input enter key
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }

        // Conversation search
        const conversationSearch = document.getElementById('conversationSearch');
        if (conversationSearch) {
            conversationSearch.addEventListener('input', (e) => {
                this.filterConversations(e.target.value);
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('newConversationModal');
            if (event.target === modal) {
                this.closeNewConversationModal();
            }
        });
    }

    filterConversations(searchTerm) {
        const filtered = this.conversations.filter(conversation =>
            conversation.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            conversation.client.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
            conversation.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const conversationsList = document.getElementById('conversationsList');
        if (conversationsList) {
            conversationsList.innerHTML = filtered.map(conversation => `
                <div class="conversation-item ${this.currentConversation?.id === conversation.id ? 'active' : ''}" 
                     onclick="messagesPage.selectConversation('${conversation.id}')">
                    <div class="conversation-avatar ${conversation.client.isOnline ? 'online' : ''}">
                        <img src="${conversation.client.avatar}" alt="${conversation.client.name}">
                    </div>
                    <div class="conversation-details">
                        <div class="conversation-header">
                            <h4>${this.escapeHtml(conversation.client.name)}</h4>
                            <span class="conversation-time">${this.formatTime(conversation.timestamp)}</span>
                        </div>
                        <p class="conversation-preview">${this.escapeHtml(conversation.lastMessage)}</p>
                        <div class="conversation-meta">
                            <span class="project-badge">${conversation.client.project}</span>
                            ${conversation.unread > 0 ? `
                                <span class="unread-badge">${conversation.unread}</span>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }
}

// Initialize messages page
let messagesPage;
document.addEventListener('DOMContentLoaded', function() {
    messagesPage = new MessagesPage();
});