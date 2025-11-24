// Project Details Page Functionality
class ProjectDetails {
    constructor() {
        this.auth = developerAuth;
        this.project = null;
        this.projectId = null;
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        this.projectId = new URLSearchParams(window.location.search).get('id');
        if (!this.projectId) {
            this.showError('No project ID provided');
            this.goBack();
            return;
        }

        await this.loadProjectDetails();
        this.setupEventListeners();
    }

    async loadProjectDetails() {
        try {
            // In real app, fetch from API: /api/projects/:id
            // For demo, using mock data
            this.project = {
                _id: this.projectId,
                title: 'E-commerce Website Development',
                description: 'Build a complete e-commerce platform with product catalog, shopping cart, user authentication, and payment integration. The platform should support multiple vendors and have an admin dashboard for inventory management, order processing, and analytics.',
                budget: 50000,
                status: 'in-progress',
                category: 'ecommerce',
                priority: 'high',
                technologies: ['React', 'Node.js', 'MongoDB', 'Express', 'Stripe', 'JWT'],
                deadline: '2024-03-15',
                createdAt: '2024-01-10',
                client: {
                    name: 'Tech Solutions Inc.',
                    email: 'contact@techsolutions.com',
                    profile: {
                        company: 'Tech Solutions Inc.',
                        location: 'Bangalore, India',
                        phone: '+91 9876543210'
                    }
                },
                requirements: [
                    'User authentication and authorization',
                    'Product catalog with categories and filters',
                    'Shopping cart and wishlist functionality',
                    'Payment gateway integration (Stripe/Razorpay)',
                    'Order management system',
                    'Admin dashboard for inventory and orders',
                    'Responsive design for mobile devices',
                    'SEO optimization'
                ],
                progress: 45,
                milestones: [
                    { name: 'Project Setup', completed: true, date: '2024-01-12' },
                    { name: 'UI/UX Design', completed: true, date: '2024-01-20' },
                    { name: 'Frontend Development', completed: false, date: '2024-02-15' },
                    { name: 'Backend Development', completed: false, date: '2024-02-28' },
                    { name: 'Testing & Deployment', completed: false, date: '2024-03-10' }
                ],
                files: [
                    { name: 'design-mockups.pdf', type: 'pdf', size: '2.4 MB', uploaded: '2024-01-15' },
                    { name: 'requirements.docx', type: 'doc', size: '1.2 MB', uploaded: '2024-01-11' },
                    { name: 'api-specification.json', type: 'json', size: '0.8 MB', uploaded: '2024-01-18' }
                ],
                discussion: [
                    {
                        user: 'client',
                        message: 'The initial design looks great! Can we make the product images larger?',
                        timestamp: '2024-01-16T10:30:00Z'
                    },
                    {
                        user: 'developer',
                        message: 'Sure, I\'ll update the product image size. Also, I\'ve completed the user authentication module.',
                        timestamp: '2024-01-16T14:15:00Z'
                    },
                    {
                        user: 'client',
                        message: 'Perfect! Looking forward to seeing the progress.',
                        timestamp: '2024-01-17T09:45:00Z'
                    }
                ]
            };

            this.renderProjectDetails();

        } catch (error) {
            console.error('Error loading project details:', error);
            this.showError('Failed to load project details');
        }
    }

    renderProjectDetails() {
        this.updateBasicInfo();
        this.renderRequirements();
        this.renderTimeline();
        this.renderClientInfo();
        this.renderProjectDetailsList();
        this.renderTechnologies();
        this.renderProgress();
        this.renderFiles();
        this.renderDiscussion();
        this.updateActionButton();
    }

    updateBasicInfo() {
        document.getElementById('projectTitle').textContent = this.project.title;
        document.getElementById('projectTitleBreadcrumb').textContent = this.project.title;
        document.getElementById('projectDescription').textContent = this.project.description;
        document.getElementById('projectStatus').textContent = this.formatStatus(this.project.status);
        document.getElementById('projectStatus').className = `project-status status-${this.project.status}`;
        document.getElementById('projectBudget').textContent = `₹${this.project.budget?.toLocaleString()}`;
        document.getElementById('projectCategory').textContent = this.formatCategory(this.project.category);
    }

    renderRequirements() {
        const requirementsList = document.getElementById('requirementsList');
        if (requirementsList) {
            requirementsList.innerHTML = this.project.requirements.map(req => `
                <div class="requirement-item">
                    <i class="fas fa-check-circle"></i>
                    <span>${this.escapeHtml(req)}</span>
                </div>
            `).join('');
        }
    }

    renderTimeline() {
        const timeline = document.getElementById('projectTimeline');
        if (timeline) {
            timeline.innerHTML = this.project.milestones.map(milestone => `
                <div class="timeline-item ${milestone.completed ? 'completed' : ''}">
                    <div class="timeline-marker">
                        <i class="fas fa-${milestone.completed ? 'check' : 'circle'}"></i>
                    </div>
                    <div class="timeline-content">
                        <h5>${this.escapeHtml(milestone.name)}</h5>
                        <span class="timeline-date">${this.formatDate(milestone.date)}</span>
                        ${milestone.completed ? '<span class="status-badge completed">Completed</span>' : '<span class="status-badge pending">Pending</span>'}
                    </div>
                </div>
            `).join('');
        }
    }

    renderClientInfo() {
        const clientInfo = document.getElementById('clientInfo');
        if (clientInfo) {
            clientInfo.innerHTML = `
                <div class="client-avatar">
                    <i class="fas fa-building"></i>
                </div>
                <div class="client-details">
                    <h5>${this.escapeHtml(this.project.client.name)}</h5>
                    <p>${this.escapeHtml(this.project.client.profile?.company || '')}</p>
                    <div class="client-contact">
                        <span><i class="fas fa-envelope"></i> ${this.project.client.email}</span>
                        <span><i class="fas fa-phone"></i> ${this.project.client.profile?.phone || 'Not provided'}</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${this.project.client.profile?.location || 'Not provided'}</span>
                    </div>
                </div>
            `;
        }
    }

    renderProjectDetailsList() {
        const detailsList = document.getElementById('projectDetailsList');
        if (detailsList) {
            detailsList.innerHTML = `
                <div class="detail-item">
                    <i class="fas fa-flag"></i>
                    <div>
                        <strong>Priority</strong>
                        <span>${this.formatPriority(this.project.priority)}</span>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-calendar"></i>
                    <div>
                        <strong>Start Date</strong>
                        <span>${this.formatDate(this.project.createdAt)}</span>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <strong>Deadline</strong>
                        <span>${this.formatDate(this.project.deadline)}</span>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-hourglass-half"></i>
                    <div>
                        <strong>Duration</strong>
                        <span>${this.calculateDuration(this.project.createdAt, this.project.deadline)}</span>
                    </div>
                </div>
            `;
        }
    }

    renderTechnologies() {
        const technologiesList = document.getElementById('technologiesList');
        if (technologiesList) {
            technologiesList.innerHTML = this.project.technologies.map(tech => `
                <span class="tech-tag">${this.escapeHtml(tech)}</span>
            `).join('');
        }
    }

    renderProgress() {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const progressMilestones = document.getElementById('progressMilestones');

        if (progressFill) {
            progressFill.style.width = `${this.project.progress}%`;
        }
        if (progressText) {
            progressText.textContent = `${this.project.progress}% Complete`;
        }
        if (progressMilestones) {
            const completed = this.project.milestones.filter(m => m.completed).length;
            const total = this.project.milestones.length;
            progressMilestones.innerHTML = `
                <div class="milestone-progress">
                    <span>${completed}/${total} Milestones Completed</span>
                    <div class="milestone-bar">
                        <div class="milestone-fill" style="width: ${(completed / total) * 100}%"></div>
                    </div>
                </div>
            `;
        }
    }

    renderFiles() {
        const filesGrid = document.getElementById('projectFiles');
        if (filesGrid) {
            filesGrid.innerHTML = this.project.files.map(file => `
                <div class="file-card">
                    <div class="file-icon">
                        <i class="fas fa-file-${file.type}"></i>
                    </div>
                    <div class="file-info">
                        <h5>${this.escapeHtml(file.name)}</h5>
                        <div class="file-meta">
                            <span>${file.size}</span>
                            <span>${this.formatDate(file.uploaded)}</span>
                        </div>
                    </div>
                    <div class="file-actions">
                        <button class="btn-action" onclick="projectDetails.downloadFile('${file.name}')">
                            <i class="fas fa-download"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }

    renderDiscussion() {
        const discussionThread = document.getElementById('discussionThread');
        if (discussionThread) {
            discussionThread.innerHTML = this.project.discussion.map(msg => `
                <div class="message ${msg.user === 'developer' ? 'sent' : 'received'}">
                    <div class="message-avatar">
                        <i class="fas fa-${msg.user === 'developer' ? 'user' : 'building'}"></i>
                    </div>
                    <div class="message-content">
                        <div class="message-header">
                            <strong>${msg.user === 'developer' ? 'You' : this.project.client.name}</strong>
                            <span class="message-time">${this.formatTime(msg.timestamp)}</span>
                        </div>
                        <p>${this.escapeHtml(msg.message)}</p>
                    </div>
                </div>
            `).join('');
        }
    }

    updateActionButton() {
        const actionButton = document.getElementById('actionButton');
        if (!actionButton) return;

        switch (this.project.status) {
            case 'pending':
                actionButton.innerHTML = '<i class="fas fa-check"></i> Accept Project';
                actionButton.onclick = () => this.acceptProject();
                break;
            case 'assigned':
                actionButton.innerHTML = '<i class="fas fa-play"></i> Start Work';
                actionButton.onclick = () => this.startWork();
                break;
            case 'in-progress':
                actionButton.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Work';
                actionButton.onclick = () => this.submitWork();
                break;
            case 'completed':
                actionButton.innerHTML = '<i class="fas fa-check-double"></i> Completed';
                actionButton.style.backgroundColor = '#10b981';
                actionButton.disabled = true;
                break;
        }
    }

    async handleMainAction() {
        // This will be handled by the individual methods based on project status
    }

    async acceptProject() {
        try {
            // Update project status to assigned
            this.project.status = 'assigned';
            this.updateActionButton();
            this.showSuccess('Project accepted successfully!');
        } catch (error) {
            console.error('Error accepting project:', error);
            this.showError('Failed to accept project');
        }
    }

    async startWork() {
        try {
            // Update project status to in-progress
            this.project.status = 'in-progress';
            this.updateActionButton();
            this.showSuccess('Project work started!');
        } catch (error) {
            console.error('Error starting work:', error);
            this.showError('Failed to start work');
        }
    }

    async submitWork() {
        if (confirm('Are you ready to submit this project for review?')) {
            try {
                // Update project status to completed
                this.project.status = 'completed';
                this.updateActionButton();
                this.showSuccess('Work submitted for review!');
            } catch (error) {
                console.error('Error submitting work:', error);
                this.showError('Failed to submit work');
            }
        }
    }

    updateProgress() {
        document.getElementById('progressModal').style.display = 'block';
    }

    closeProgressModal() {
        document.getElementById('progressModal').style.display = 'none';
    }

    async submitProgressUpdate(formData) {
        try {
            this.project.progress = formData.progressPercentage;
            this.project.discussion.push({
                user: 'developer',
                message: `Progress Update: ${formData.progressUpdate}\n\nNext Steps: ${formData.nextSteps}`,
                timestamp: new Date().toISOString()
            });

            this.renderProgress();
            this.renderDiscussion();
            this.closeProgressModal();

            this.showSuccess('Progress updated successfully!');

        } catch (error) {
            console.error('Error updating progress:', error);
            this.showError('Failed to update progress');
        }
    }

    sendMessage() {
        alert('This would open the messages page to chat with the client.');
    }

    requestExtension() {
        const newDate = prompt('Request extension until (YYYY-MM-DD):', this.project.deadline);
        if (newDate) {
            this.showSuccess('Extension request sent to client!');
        }
    }

    generateInvoice() {
        alert('Generating invoice... This would create and download an invoice PDF.');
    }

    uploadFile() {
        alert('This would open a file upload dialog to add files to the project.');
    }

    downloadFile(filename) {
        alert(`Downloading ${filename}`);
    }

    async postUpdate() {
        const input = document.getElementById('discussionInput');
        const message = input.value.trim();

        if (!message) return;

        try {
            this.project.discussion.push({
                user: 'developer',
                message: message,
                timestamp: new Date().toISOString()
            });

            this.renderDiscussion();
            input.value = '';

            this.showSuccess('Update posted successfully!');

        } catch (error) {
            console.error('Error posting update:', error);
            this.showError('Failed to post update');
        }
    }

    goBack() {
        window.location.href = 'projects.html';
    }

    // Utility methods
    formatStatus(status) {
        const statusMap = {
            'pending': 'Pending',
            'assigned': 'Assigned',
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
            'api': 'API Development',
            'database': 'Database',
            'ui-ux': 'UI/UX Design'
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

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatTime(timestamp) {
        return new Date(timestamp).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    calculateDuration(start, end) {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return `${diffDays} days`;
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
        // Progress percentage slider
        const progressSlider = document.getElementById('progressPercentage');
        if (progressSlider) {
            progressSlider.addEventListener('input', (e) => {
                document.getElementById('progressValue').textContent = `${e.target.value}%`;
            });
        }

        // Progress form submission
        const progressForm = document.getElementById('progressForm');
        if (progressForm) {
            progressForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    progressPercentage: document.getElementById('progressPercentage').value,
                    progressUpdate: document.getElementById('progressUpdate').value,
                    nextSteps: document.getElementById('nextSteps').value
                };
                this.submitProgressUpdate(formData);
            });
        }

        // Discussion input enter key
        const discussionInput = document.getElementById('discussionInput');
        if (discussionInput) {
            discussionInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.postUpdate();
                }
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('progressModal');
            if (event.target === modal) {
                this.closeProgressModal();
            }
        });
    }
}

// Initialize project details page
let projectDetails;
document.addEventListener('DOMContentLoaded', function() {
    projectDetails = new ProjectDetails();
});