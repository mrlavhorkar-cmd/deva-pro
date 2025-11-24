// My Projects Page Functionality
class MyProjectsPage {
    constructor() {
        this.auth = developerAuth;
        this.projects = [];
        this.filteredProjects = [];
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadProjects();
        this.setupEventListeners();
    }

    async loadProjects() {
        try {
            this.projects = await this.auth.makeAuthenticatedRequest('/projects');
            this.filteredProjects = [...this.projects];
            this.renderProjects();
            this.toggleEmptyState();

        } catch (error) {
            console.error('Error loading projects:', error);
            this.showError('Failed to load projects');
        }
    }

    renderProjects() {
        const projectsGrid = document.getElementById('projectsGrid');
        if (!projectsGrid) return;

        projectsGrid.innerHTML = this.filteredProjects.map(project => `
            <div class="project-card fade-in">
                <div class="project-card-header">
                    <h3>${this.escapeHtml(project.title)}</h3>
                    <span class="project-status status-${project.status}">
                        ${this.formatStatus(project.status)}
                    </span>
                </div>
                <div class="project-card-body">
                    <p class="project-description">${this.escapeHtml(project.description)}</p>
                    <div class="project-technologies">
                        ${project.technologies?.map(tech => `
                            <span class="tech-tag">${this.escapeHtml(tech)}</span>
                        `).join('') || ''}
                    </div>
                    <div class="project-meta">
                        <div class="meta-item">
                            <i class="fas fa-user"></i>
                            <span>${project.client?.name || 'Unknown Client'}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-rupee-sign"></i>
                            <span>₹${project.budget?.toLocaleString() || '0'}</span>
                        </div>
                        <div class="meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}</span>
                        </div>
                    </div>
                </div>
                <div class="project-card-footer">
                    <button class="btn-action" onclick="myProjectsPage.viewProject('${project._id}')">
                        <i class="fas fa-eye"></i>
                        View Details
                    </button>
                    ${project.status === 'assigned' ? `
                        <button class="btn-action primary" onclick="myProjectsPage.startProject('${project._id}')">
                            <i class="fas fa-play"></i>
                            Start Work
                        </button>
                    ` : ''}
                    ${project.status === 'in-progress' ? `
                        <button class="btn-action primary" onclick="myProjectsPage.updateProgress('${project._id}')">
                            <i class="fas fa-tasks"></i>
                            Update Progress
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    filterProjects() {
        const statusFilter = document.getElementById('statusFilter').value;
        const sortFilter = document.getElementById('sortFilter').value;
        const searchTerm = document.getElementById('projectSearch').value.toLowerCase();

        this.filteredProjects = this.projects.filter(project => {
            const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
            const matchesSearch = project.title.toLowerCase().includes(searchTerm) ||
                               project.description.toLowerCase().includes(searchTerm);
            return matchesStatus && matchesSearch;
        });

        // Sort projects
        this.filteredProjects.sort((a, b) => {
            switch (sortFilter) {
                case 'oldest':
                    return new Date(a.createdAt) - new Date(b.createdAt);
                case 'budget':
                    return (b.budget || 0) - (a.budget || 0);
                case 'deadline':
                    return new Date(a.deadline || 0) - new Date(b.deadline || 0);
                case 'newest':
                default:
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        this.renderProjects();
        this.toggleEmptyState();
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('emptyState');
        const projectsGrid = document.getElementById('projectsGrid');
        
        if (this.filteredProjects.length === 0) {
            emptyState.style.display = 'block';
            projectsGrid.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            projectsGrid.style.display = 'grid';
        }
    }

    async startProject(projectId) {
        try {
            await this.auth.makeAuthenticatedRequest(`/projects/${projectId}`, {
                method: 'PUT',
                body: JSON.stringify({ status: 'in-progress' })
            });

            this.showSuccess('Project started successfully!');
            await this.loadProjects(); // Reload projects

        } catch (error) {
            console.error('Error starting project:', error);
            this.showError('Failed to start project');
        }
    }

    async updateProgress(projectId) {
        // This would typically open a progress update modal
        const progress = prompt('Enter progress update (0-100%):');
        if (progress !== null) {
            this.showSuccess(`Progress updated to ${progress}%`);
        }
    }

    viewProject(projectId) {
        window.location.href = `project-details.html?id=${projectId}`;
    }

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

    setupEventListeners() {
        // Filter event listeners
        const statusFilter = document.getElementById('statusFilter');
        const sortFilter = document.getElementById('sortFilter');
        const projectSearch = document.getElementById('projectSearch');

        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterProjects());
        }
        if (sortFilter) {
            sortFilter.addEventListener('change', () => this.filterProjects());
        }
        if (projectSearch) {
            projectSearch.addEventListener('input', () => this.filterProjects());
        }
    }
}

// Initialize projects page
let myProjectsPage;
document.addEventListener('DOMContentLoaded', function() {
    myProjectsPage = new MyProjectsPage();
});