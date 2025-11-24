// Available Projects Page Functionality
class AvailableProjects {
    constructor() {
        this.auth = developerAuth;
        this.projects = [];
        this.filteredProjects = [];
        this.currentPage = 1;
        this.pageSize = 6;
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadAvailableProjects();
        this.setupEventListeners();
    }

    async loadAvailableProjects() {
        try {
            this.projects = await this.auth.makeAuthenticatedRequest('/projects/available');
            this.filteredProjects = [...this.projects];
            this.renderProjects();
            this.updateStats();
            this.toggleEmptyState();
            this.toggleLoadMore();

        } catch (error) {
            console.error('Error loading available projects:', error);
            this.showError('Failed to load available projects');
        }
    }

    renderProjects() {
        const projectsGrid = document.getElementById('projectsGrid');
        if (!projectsGrid) return;

        const visibleProjects = this.filteredProjects.slice(0, this.currentPage * this.pageSize);

        projectsGrid.innerHTML = visibleProjects.map(project => `
            <div class="project-card detailed fade-in">
                <div class="project-card-header">
                    <div class="project-title-section">
                        <h3>${this.escapeHtml(project.title)}</h3>
                        <div class="project-meta-badges">
                            <span class="project-budget">₹${project.budget?.toLocaleString() || '0'}</span>
                            <span class="project-category">${this.formatCategory(project.category)}</span>
                        </div>
                    </div>
                    <span class="project-status status-pending">Available</span>
                </div>
                
                <div class="project-card-body">
                    <p class="project-description">${this.escapeHtml(project.description)}</p>
                    
                    <div class="project-details">
                        <div class="detail-item">
                            <i class="fas fa-user"></i>
                            <span><strong>Client:</strong> ${project.client?.name || 'Unknown'}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-clock"></i>
                            <span><strong>Posted:</strong> ${this.formatDate(project.createdAt)}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-calendar"></i>
                            <span><strong>Deadline:</strong> ${project.deadline ? this.formatDate(project.deadline) : 'Flexible'}</span>
                        </div>
                    </div>

                    <div class="project-technologies">
                        ${project.technologies?.map(tech => `
                            <span class="tech-tag">${this.escapeHtml(tech)}</span>
                        `).join('') || '<span class="tech-tag">Not specified</span>'}
                    </div>

                    <div class="project-requirements">
                        <div class="requirement-item">
                            <i class="fas fa-star"></i>
                            <span>${project.requireProposal ? 'Proposal Required' : 'Direct Assignment'}</span>
                        </div>
                        <div class="requirement-item">
                            <i class="fas fa-flag"></i>
                            <span>Priority: ${this.formatPriority(project.priority)}</span>
                        </div>
                    </div>
                </div>

                <div class="project-card-footer">
                    <button class="btn-action" onclick="availableProjects.viewProject('${project._id}')">
                        <i class="fas fa-eye"></i>
                        View Details
                    </button>
                    <button class="btn-action primary" onclick="availableProjects.applyForProject('${project._id}')">
                        <i class="fas fa-paper-plane"></i>
                        Apply Now
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterProjects() {
        const categoryFilter = document.getElementById('categoryFilter').value;
        const budgetFilter = document.getElementById('budgetFilter').value;
        const durationFilter = document.getElementById('durationFilter').value;
        const skillsFilter = document.getElementById('skillsFilter').value;
        const searchTerm = document.getElementById('projectSearch').value.toLowerCase();

        this.filteredProjects = this.projects.filter(project => {
            // Search filter
            const matchesSearch = project.title.toLowerCase().includes(searchTerm) ||
                               project.description.toLowerCase().includes(searchTerm) ||
                               project.technologies?.some(tech => tech.toLowerCase().includes(searchTerm));

            // Category filter
            const matchesCategory = categoryFilter === 'all' || project.category === categoryFilter;

            // Budget filter
            let matchesBudget = true;
            if (budgetFilter !== 'all' && project.budget) {
                const budget = project.budget;
                switch (budgetFilter) {
                    case '0-10000': matchesBudget = budget <= 10000; break;
                    case '10000-50000': matchesBudget = budget > 10000 && budget <= 50000; break;
                    case '50000-100000': matchesBudget = budget > 50000 && budget <= 100000; break;
                    case '100000+': matchesBudget = budget > 100000; break;
                }
            }

            // Skills match filter (simplified)
            let matchesSkills = true;
            if (skillsFilter === 'matched') {
                // In real app, compare with developer's skills
                matchesSkills = true;
            } else if (skillsFilter === 'high-demand') {
                // In real app, check if skills are in high demand
                matchesSkills = project.technologies?.some(tech => 
                    ['React', 'Node.js', 'Python', 'JavaScript'].includes(tech)
                );
            }

            return matchesSearch && matchesCategory && matchesBudget && matchesSkills;
        });

        this.currentPage = 1;
        this.renderProjects();
        this.updateStats();
        this.toggleEmptyState();
        this.toggleLoadMore();
    }

    updateStats() {
        const projectsCount = document.getElementById('projectsCount');
        if (projectsCount) {
            projectsCount.textContent = this.filteredProjects.length;
        }
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('emptyState');
        const projectsGrid = document.getElementById('projectsGrid');
        const loadMoreSection = document.getElementById('loadMoreSection');
        
        if (this.filteredProjects.length === 0) {
            emptyState.style.display = 'block';
            projectsGrid.style.display = 'none';
            loadMoreSection.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            projectsGrid.style.display = 'grid';
            loadMoreSection.style.display = 'flex';
        }
    }

    toggleLoadMore() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (this.filteredProjects.length <= this.currentPage * this.pageSize) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
        }
    }

    loadMore() {
        this.currentPage++;
        this.renderProjects();
        this.toggleLoadMore();
    }

    async viewProject(projectId) {
        try {
            const project = await this.auth.makeAuthenticatedRequest(`/projects/${projectId}`);
            this.showProjectModal(project);
        } catch (error) {
            console.error('Error loading project details:', error);
            this.showError('Failed to load project details');
        }
    }

    showProjectModal(project) {
        const modalContent = document.getElementById('projectModalContent');
        modalContent.innerHTML = this.createProjectModalContent(project);
        document.getElementById('projectModal').style.display = 'block';
    }

    createProjectModalContent(project) {
        return `
            <div class="project-detail-modal">
                <div class="project-header">
                    <h4>${this.escapeHtml(project.title)}</h4>
                    <div class="project-meta">
                        <span class="budget">₹${project.budget?.toLocaleString() || '0'}</span>
                        <span class="category">${this.formatCategory(project.category)}</span>
                        <span class="priority ${project.priority}">${this.formatPriority(project.priority)} Priority</span>
                    </div>
                </div>

                <div class="project-section">
                    <h5>Project Description</h5>
                    <p>${this.escapeHtml(project.description)}</p>
                </div>

                <div class="project-section">
                    <h5>Client Information</h5>
                    <div class="client-info">
                        <div class="client-avatar">
                            <i class="fas fa-building"></i>
                        </div>
                        <div class="client-details">
                            <strong>${project.client?.name || 'Unknown Client'}</strong>
                            <span>${project.client?.email || 'Email not provided'}</span>
                            ${project.client?.profile?.company ? `<span>${project.client.profile.company}</span>` : ''}
                        </div>
                    </div>
                </div>

                <div class="project-section">
                    <h5>Technical Requirements</h5>
                    <div class="technologies-list">
                        ${project.technologies?.map(tech => `
                            <span class="tech-tag large">${this.escapeHtml(tech)}</span>
                        `).join('') || '<span>No specific technologies mentioned</span>'}
                    </div>
                </div>

                <div class="project-section">
                    <h5>Project Details</h5>
                    <div class="details-grid">
                        <div class="detail-card">
                            <i class="fas fa-calendar"></i>
                            <div>
                                <strong>Posted On</strong>
                                <span>${this.formatDate(project.createdAt)}</span>
                            </div>
                        </div>
                        <div class="detail-card">
                            <i class="fas fa-clock"></i>
                            <div>
                                <strong>Deadline</strong>
                                <span>${project.deadline ? this.formatDate(project.deadline) : 'Flexible'}</span>
                            </div>
                        </div>
                        <div class="detail-card">
                            <i class="fas fa-flag"></i>
                            <div>
                                <strong>Priority</strong>
                                <span>${this.formatPriority(project.priority)}</span>
                            </div>
                        </div>
                        <div class="detail-card">
                            <i class="fas fa-file-alt"></i>
                            <div>
                                <strong>Proposal</strong>
                                <span>${project.requireProposal ? 'Required' : 'Not Required'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="modal-actions">
                    <button class="btn-secondary" onclick="availableProjects.closeModal()">
                        <i class="fas fa-times"></i>
                        Close
                    </button>
                    <button class="btn-primary" onclick="availableProjects.applyForProject('${project._id}')">
                        <i class="fas fa-paper-plane"></i>
                        Apply for Project
                    </button>
                </div>
            </div>
        `;
    }

    async applyForProject(projectId) {
        try {
            // Apply for the project
            await this.auth.makeAuthenticatedRequest(`/projects/${projectId}`, {
                method: 'PUT',
                body: JSON.stringify({ assignSelf: true })
            });

            this.closeModal();
            this.showSuccess('Successfully applied for the project!');
            
            // Remove the project from available list
            this.projects = this.projects.filter(p => p._id !== projectId);
            this.filterProjects();

        } catch (error) {
            console.error('Error applying for project:', error);
            this.showError('Failed to apply for project');
        }
    }

    closeModal() {
        document.getElementById('projectModal').style.display = 'none';
    }

    clearFilters() {
        document.getElementById('categoryFilter').value = 'all';
        document.getElementById('budgetFilter').value = 'all';
        document.getElementById('durationFilter').value = 'all';
        document.getElementById('skillsFilter').value = 'all';
        document.getElementById('projectSearch').value = '';
        this.filterProjects();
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
        return categoryMap[category] || category || 'General';
    }

    formatPriority(priority) {
        const priorityMap = {
            'low': 'Low',
            'medium': 'Medium',
            'high': 'High',
            'urgent': 'Urgent'
        };
        return priorityMap[priority] || 'Medium';
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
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
        // Filter event listeners
        const filters = ['categoryFilter', 'budgetFilter', 'durationFilter', 'skillsFilter'];
        filters.forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.addEventListener('change', () => this.filterProjects());
            }
        });

        // Search input listener
        const searchInput = document.getElementById('projectSearch');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterProjects());
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('projectModal');
            if (event.target === modal) {
                this.closeModal();
            }
        });
    }
}

// Initialize available projects page
let availableProjects;
document.addEventListener('DOMContentLoaded', function() {
    availableProjects = new AvailableProjects();
});