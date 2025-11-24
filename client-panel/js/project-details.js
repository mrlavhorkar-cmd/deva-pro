// Project Details functionality
class ProjectDetailsPage {
    constructor() {
        this.projectId = null;
        this.project = null;
        this.init();
    }

    async init() {
        await this.getProjectId();
        await this.loadProjectDetails();
        this.setupEventListeners();
    }

    async getProjectId() {
        const urlParams = new URLSearchParams(window.location.search);
        this.projectId = urlParams.get('id');
        
        if (!this.projectId) {
            this.showError('No project ID provided');
            window.location.href = 'projects.html';
            return;
        }
    }

    async loadProjectDetails() {
        try {
            // For demo purposes, we'll create sample project data
            // In a real app, you would fetch this from your API
            this.project = this.generateSampleProject();
            this.renderProjectDetails();
            
        } catch (error) {
            console.error('Error loading project details:', error);
            this.showError('Failed to load project details');
        }
    }

    generateSampleProject() {
        return {
            _id: this.projectId,
            title: 'E-commerce Website Development',
            description: 'Develop a complete e-commerce website with product catalog, shopping cart, user authentication, and payment integration. The website should be responsive and optimized for both desktop and mobile devices.',
            budget: 5000,
            deadline: '2024-03-15',
            status: 'in-progress',
            category: 'web-development',
            priority: 'high',
            technologies: ['React', 'Node.js', 'MongoDB', 'Express', 'Stripe API'],
            createdAt: '2024-01-15',
            client: {
                name: 'Client User',
                email: 'client@demo.com'
            },
            developer: {
                name: 'John Developer',
                email: 'john@dev.com',
                hourlyRate: 50
            },
            milestones: [
                {
                    title: 'Project Setup & Planning',
                    description: 'Initial project setup and planning phase',
                    status: 'completed',
                    dueDate: '2024-01-20'
                },
                {
                    title: 'UI/UX Design',
                    description: 'Design user interface and user experience',
                    status: 'completed',
                    dueDate: '2024-01-31'
                },
                {
                    title: 'Frontend Development',
                    description: 'Develop React frontend with responsive design',
                    status: 'in-progress',
                    dueDate: '2024-02-20'
                },
                {
                    title: 'Backend Development',
                    description: 'Develop Node.js backend with API endpoints',
                    status: 'pending',
                    dueDate: '2024-03-05'
                },
                {
                    title: 'Testing & Deployment',
                    description: 'Final testing and deployment to production',
                    status: 'pending',
                    dueDate: '2024-03-15'
                }
            ],
            messages: [
                {
                    sender: 'developer',
                    name: 'John Developer',
                    message: 'I have completed the initial project setup. Could you please review the project structure?',
                    timestamp: '2024-01-16T10:30:00Z'
                },
                {
                    sender: 'client',
                    name: 'Client User',
                    message: 'The project structure looks good. Please proceed with the UI/UX design phase.',
                    timestamp: '2024-01-16T14:20:00Z'
                },
                {
                    sender: 'developer',
                    name: 'John Developer',
                    message: 'UI/UX design is complete. I have sent you the design mockups for review.',
                    timestamp: '2024-01-25T09:15:00Z'
                }
            ]
        };
    }

    renderProjectDetails() {
        document.getElementById('projectTitle').textContent = this.project.title;
        
        const container = document.querySelector('.project-details-container');
        container.innerHTML = this.createProjectDetailsHTML();
    }

    createProjectDetailsHTML() {
        return `
            <div class="project-overview">
                <div class="overview-grid">
                    <div class="overview-card">
                        <h3>Project Overview</h3>
                        <div class="overview-details">
                            <div class="detail-item">
                                <label>Status:</label>
                                <span class="project-status status-${this.project.status}">
                                    ${this.formatStatus(this.project.status)}
                                </span>
                            </div>
                            <div class="detail-item">
                                <label>Budget:</label>
                                <span class="budget">$${this.project.budget?.toLocaleString() || 'N/A'}</span>
                            </div>
                            <div class="detail-item">
                                <label>Deadline:</label>
                                <span>${this.project.deadline ? new Date(this.project.deadline).toLocaleDateString() : 'Not set'}</span>
                            </div>
                            <div class="detail-item">
                                <label>Category:</label>
                                <span>${this.formatCategory(this.project.category)}</span>
                            </div>
                            <div class="detail-item">
                                <label>Priority:</label>
                                <span class="priority-${this.project.priority}">${this.formatPriority(this.project.priority)}</span>
                            </div>
                            <div class="detail-item">
                                <label>Created:</label>
                                <span>${new Date(this.project.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <div class="overview-card">
                        <h3>Assigned Developer</h3>
                        ${this.project.developer ? `
                            <div class="developer-info">
                                <div class="developer-avatar">
                                    <i class="fas fa-laptop-code"></i>
                                </div>
                                <div class="developer-details">
                                    <h4>${this.escapeHtml(this.project.developer.name)}</h4>
                                    <p>${this.escapeHtml(this.project.developer.email)}</p>
                                    <p>$${this.project.developer.hourlyRate}/hour</p>
                                    <div class="rating">
                                        ⭐⭐⭐⭐⭐ 4.8
                                    </div>
                                </div>
                            </div>
                            <div class="developer-actions">
                                <button class="btn-primary" onclick="projectDetailsPage.messageDeveloper()">
                                    <i class="fas fa-envelope"></i>
                                    Message
                                </button>
                                <button class="btn-secondary" onclick="projectDetailsPage.viewDeveloperProfile()">
                                    <i class="fas fa-eye"></i>
                                    View Profile
                                </button>
                            </div>
                        ` : '<p class="text-muted">No developer assigned yet</p>'}
                    </div>
                </div>
            </div>

            <div class="project-sections">
                <div class="project-section">
                    <h3>Project Description</h3>
                    <div class="description-content">
                        <p>${this.escapeHtml(this.project.description)}</p>
                    </div>
                </div>

                <div class="project-section">
                    <h3>Technologies</h3>
                    <div class="technologies-list">
                        ${this.project.technologies?.map(tech => 
                            `<span class="skill-tag">${this.escapeHtml(tech)}</span>`
                        ).join('') || '<p class="text-muted">No technologies specified</p>'}
                    </div>
                </div>

                <div class="project-section">
                    <div class="section-header">
                        <h3>Project Milestones</h3>
                        <button class="btn-secondary" onclick="projectDetailsPage.addMilestone()">
                            <i class="fas fa-plus"></i>
                            Add Milestone
                        </button>
                    </div>
                    <div class="milestones-list">
                        ${this.createMilestonesHTML()}
                    </div>
                </div>

                <div class="project-section">
                    <h3>Recent Messages</h3>
                    <div class="messages-container">
                        ${this.createMessagesHTML()}
                    </div>
                    <div class="message-input">
                        <textarea placeholder="Type your message..." rows="3"></textarea>
                        <button class="btn-primary" onclick="projectDetailsPage.sendMessage()">
                            <i class="fas fa-paper-plane"></i>
                            Send
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    createMilestonesHTML() {
        if (!this.project.milestones || this.project.milestones.length === 0) {
            return '<p class="text-muted">No milestones added yet</p>';
        }

        return this.project.milestones.map(milestone => `
            <div class="milestone-item ${milestone.status}">
                <div class="milestone-header">
                    <h4>${this.escapeHtml(milestone.title)}</h4>
                    <span class="milestone-status status-${milestone.status}">
                        ${this.formatStatus(milestone.status)}
                    </span>
                </div>
                <p class="milestone-description">${this.escapeHtml(milestone.description)}</p>
                <div class="milestone-footer">
                    <span class="due-date">Due: ${new Date(milestone.dueDate).toLocaleDateString()}</span>
                    <div class="milestone-actions">
                        ${milestone.status !== 'completed' ? `
                            <button class="btn-action" onclick="projectDetailsPage.updateMilestoneStatus('${milestone.title}', 'completed')">
                                Mark Complete
                            </button>
                        ` : ''}
                        <button class="btn-secondary" onclick="projectDetailsPage.editMilestone('${milestone.title}')">
                            Edit
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    createMessagesHTML() {
        if (!this.project.messages || this.project.messages.length === 0) {
            return '<p class="text-muted">No messages yet</p>';
        }

        return this.project.messages.map(message => `
            <div class="message-item ${message.sender}">
                <div class="message-header">
                    <strong>${this.escapeHtml(message.name)}</strong>
                    <span class="message-time">${new Date(message.timestamp).toLocaleString()}</span>
                </div>
                <div class="message-content">
                    <p>${this.escapeHtml(message.message)}</p>
                </div>
            </div>
        `).join('');
    }

    formatStatus(status) {
        const statusMap = {
            'pending': 'Pending',
            'in-progress': 'In Progress',
            'completed': 'Completed',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    }

    formatCategory(category) {
        const categoryMap = {
            'web-development': 'Web Development',
            'mobile-app': 'Mobile App',
            'ecommerce': 'E-commerce',
            'cms': 'CMS Development',
            'api': 'API Development',
            'database': 'Database Design',
            'ui-ux': 'UI/UX Design',
            'other': 'Other'
        };
        return categoryMap[category] || category;
    }

    formatPriority(priority) {
        const priorityMap = {
            'low': 'Low',
            'medium': 'Medium',
            'high': 'High',
            'urgent': 'Urgent'
        };
        return priorityMap[priority] || priority;
    }

    messageDeveloper() {
        if (this.project.developer) {
            alert(`Opening message dialog with ${this.project.developer.name}`);
        } else {
            this.showError('No developer assigned to this project');
        }
    }

    viewDeveloperProfile() {
        if (this.project.developer) {
            alert(`Viewing profile of ${this.project.developer.name}`);
        } else {
            this.showError('No developer assigned to this project');
        }
    }

    addMilestone() {
        alert('Add milestone feature coming soon!');
    }

    updateMilestoneStatus(milestoneTitle, status) {
        alert(`Updating milestone "${milestoneTitle}" to ${status}`);
    }

    editMilestone(milestoneTitle) {
        alert(`Editing milestone "${milestoneTitle}"`);
    }

    sendMessage() {
        const messageInput = document.querySelector('.message-input textarea');
        const message = messageInput.value.trim();
        
        if (message) {
            alert(`Sending message: ${message}`);
            messageInput.value = '';
        } else {
            this.showError('Please enter a message');
        }
    }

    setupEventListeners() {
        // Add any additional event listeners here
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }
}

// Global function for edit project
function editProject() {
    window.location.href = `create-project.html?edit=${projectDetailsPage.projectId}`;
}

// Initialize project details page
let projectDetailsPage;
document.addEventListener('DOMContentLoaded', function() {
    projectDetailsPage = new ProjectDetailsPage();
});