// Projects page functionality
class ProjectsPage {
    constructor() {
        this.projects = [];
        this.filteredProjects = [];
        this.init();
    }

    async init() {
        await this.loadProjects();
        this.setupEventListeners();
    }

    async loadProjects() {
        try {
            this.projects = await makeAuthenticatedRequest('/projects');
            this.filteredProjects = [...this.projects];
            this.renderProjects();
            this.toggleEmptyState();

        } catch (error) {
            console.error('Error loading projects:', error);
            this.showError('Failed to load projects');
        }
    }

    renderProjects() {
        const container = document.getElementById('projectsContainer');
        container.innerHTML = '';

        this.filteredProjects.forEach(project => {
            const projectElement = this.createProjectElement(project);
            container.appendChild(projectElement);
        });
    }

    createProjectElement(project) {
        const element = document.createElement('div');
        element.className = 'project-card';
        element.innerHTML = `
            <div class="project-header">
                <div class="project-title">${this.escapeHtml(project.title)}</div>
                <div class="project-status status-${project.status}">${this.formatStatus(project.status)}</div>
            </div>
            <div class="project-description">${this.escapeHtml(project.description || 'No description provided')}</div>
            <div class="project-technologies">
                ${project.technologies?.map(tech => `<span class="skill-tag">${tech}</span>`).join('') || ''}
            </div>
            <div class="project-footer">
                <div class="project-meta">
                    <span class="project-budget">$${project.budget || 'N/A'}</span>
                    <span class="project-date">${new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div class="project-actions">
                    <button class="btn-action" onclick="projectsPage.openProjectModal('${project._id}')">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
            </div>
        `;
        return element;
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
        const container = document.getElementById('projectsContainer');
        
        if (this.filteredProjects.length === 0) {
            emptyState.style.display = 'block';
            container.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            container.style.display = 'block';
        }
    }

    openProjectModal(projectId) {
        this.currentProjectId = projectId;
        document.getElementById('projectModal').style.display = 'block';
    }

    closeProjectModal() {
        document.getElementById('projectModal').style.display = 'none';
        this.currentProjectId = null;
    }

    viewProjectDetails() {
        if (this.currentProjectId) {
            window.location.href = `project-details.html?id=${this.currentProjectId}`;
        }
    }

    editProject() {
        if (this.currentProjectId) {
            window.location.href = `create-project.html?edit=${this.currentProjectId}`;
        }
    }

    async deleteProject() {
        if (!this.currentProjectId) return;

        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            return;
        }

        try {
            await makeAuthenticatedRequest(`/projects/${this.currentProjectId}`, {
                method: 'DELETE'
            });

            this.closeProjectModal();
            await this.loadProjects(); // Reload projects
            this.showSuccess('Project deleted successfully');

        } catch (error) {
            console.error('Error deleting project:', error);
            this.showError('Failed to delete project');
        }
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
        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('projectModal');
            if (event.target === modal) {
                this.closeProjectModal();
            }
        });
    }
}

// Global functions for HTML onclick handlers
function filterProjects() {
    projectsPage.filterProjects();
}

function closeProjectModal() {
    projectsPage.closeProjectModal();
}

function viewProjectDetails() {
    projectsPage.viewProjectDetails();
}

function editProject() {
    projectsPage.editProject();
}

function deleteProject() {
    projectsPage.deleteProject();
}

// Initialize projects page
let projectsPage;
document.addEventListener('DOMContentLoaded', function() {
    projectsPage = new ProjectsPage();
});