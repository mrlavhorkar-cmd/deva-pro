// Projects management functionality
class ProjectsManagement {
    constructor() {
        this.projects = [];
        this.filteredProjects = [];
        this.clients = [];
        this.developers = [];
        this.currentPage = 1;
        this.pageSize = 10;
        this.init();
    }

    async init() {
        await this.loadClients();
        await this.loadDevelopers();
        await this.loadProjects();
        this.setupEventListeners();
        this.setupPagination();
    }

    async loadProjects() {
        try {
            const response = await makeAuthenticatedRequest('/projects');
            this.projects = response;
            this.filteredProjects = [...this.projects];
            this.renderProjects();
            this.toggleEmptyState();
            this.updatePagination();
        } catch (error) {
            console.error('Error loading projects:', error);
            showError('Failed to load projects');
        }
    }

    async loadClients() {
        try {
            const users = await makeAuthenticatedRequest('/users');
            this.clients = users.filter(user => user.userType === 'client');
            this.populateClientFilter();
        } catch (error) {
            console.error('Error loading clients:', error);
        }
    }

    async loadDevelopers() {
        try {
            const developers = await makeAuthenticatedRequest('/developers');
            this.developers = developers;
        } catch (error) {
            console.error('Error loading developers:', error);
        }
    }

    populateClientFilter() {
        const select = document.getElementById('clientFilter');
        if (!select) return;
        
        select.innerHTML = '<option value="all">All Clients</option>';
        
        this.clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client._id;
            option.textContent = client.name;
            select.appendChild(option);
        });
    }

    populateClientSelect() {
        const select = document.getElementById('projectClient');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select Client</option>';
        
        this.clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client._id;
            option.textContent = client.name;
            select.appendChild(option);
        });
    }

    populateDeveloperSelect() {
        const select = document.getElementById('assignDeveloper');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select Developer</option>';
        
        this.developers.forEach(developer => {
            const option = document.createElement('option');
            option.value = developer._id;
            option.textContent = developer.name;
            select.appendChild(option);
        });
    }

    renderProjects() {
        const table = document.getElementById('projectsTable');
        if (!table) return;

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        const projectsToShow = this.filteredProjects.slice(startIndex, endIndex);

        table.innerHTML = '';

        if (projectsToShow.length === 0) {
            this.toggleEmptyState();
            return;
        }

        projectsToShow.forEach(project => {
            const row = this.createProjectRow(project);
            table.appendChild(row);
        });
    }

    createProjectRow(project) {
        const row = document.createElement('tr');
        
        const statusBadge = this.getStatusBadge(project.status);
        const budget = project.budget ? formatCurrency(project.budget) : 'Not set';
        const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Not set';
        const clientName = project.client ? project.client.name : 'Unknown';
        const developerName = project.developer ? project.developer.name : 'Not assigned';

        row.innerHTML = `
            <td>${escapeHtml(project.title)}</td>
            <td>${escapeHtml(clientName)}</td>
            <td>${escapeHtml(developerName)}</td>
            <td>${budget}</td>
            <td>${deadline}</td>
            <td>${statusBadge}</td>
            <td>${formatDate(project.createdAt)}</td>
            <td>
                <button class="btn-assign btn-sm" onclick="projectsManagement.openAssignModal('${project._id}')" ${project.developer ? 'disabled' : ''}>
                    <i class="fas fa-user-tie"></i> Assign
                </button>
                <button class="btn-edit btn-sm" onclick="projectsManagement.viewProjectDetails('${project._id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-delete btn-sm" onclick="projectsManagement.deleteProject('${project._id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        
        return row;
    }

    getStatusBadge(status) {
        const badges = {
            'pending': '<span class="badge badge-warning">Pending</span>',
            'assigned': '<span class="badge badge-info">Assigned</span>',
            'in-progress': '<span class="badge badge-primary">In Progress</span>',
            'completed': '<span class="badge badge-success">Completed</span>',
            'cancelled': '<span class="badge badge-danger">Cancelled</span>'
        };
        return badges[status] || '<span class="badge badge-warning">Unknown</span>';
    }

    filterProjects() {
        const statusFilter = document.getElementById('statusFilter')?.value || 'all';
        const clientFilter = document.getElementById('clientFilter')?.value || 'all';
        const searchTerm = document.getElementById('projectSearch')?.value.toLowerCase() || '';

        this.filteredProjects = this.projects.filter(project => {
            const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
            const matchesClient = clientFilter === 'all' || project.client?._id === clientFilter;
            const matchesSearch = project.title.toLowerCase().includes(searchTerm) ||
                               (project.description && project.description.toLowerCase().includes(searchTerm));
            return matchesStatus && matchesClient && matchesSearch;
        });

        this.currentPage = 1;
        this.renderProjects();
        this.toggleEmptyState();
        this.updatePagination();
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('emptyProjects');
        const table = document.querySelector('.table-container');
        const pagination = document.getElementById('pagination');
        
        if (!emptyState || !table) return;

        if (this.filteredProjects.length === 0) {
            emptyState.style.display = 'block';
            table.style.display = 'none';
            if (pagination) pagination.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            table.style.display = 'block';
            if (pagination) pagination.style.display = 'flex';
        }
    }

    openAssignModal(projectId) {
        this.populateDeveloperSelect();
        document.getElementById('assignProjectId').value = projectId;
        document.getElementById('assignDeveloperModal').style.display = 'block';
    }

    closeAssignDeveloperModal() {
        document.getElementById('assignDeveloperModal').style.display = 'none';
        document.getElementById('assignDeveloperForm').reset();
    }

    async assignDeveloper() {
        const projectId = document.getElementById('assignProjectId').value;
        const developerId = document.getElementById('assignDeveloper').value;

        if (!projectId || !developerId) {
            showError('Please select a developer');
            return;
        }

        try {
            await makeAuthenticatedRequest(`/projects/${projectId}/assign`, {
                method: 'PUT',
                body: JSON.stringify({ developerId })
            });

            showSuccess('Developer assigned successfully!');
            this.closeAssignDeveloperModal();
            await this.loadProjects();

        } catch (error) {
            console.error('Error assigning developer:', error);
            showError('Failed to assign developer');
        }
    }

    async deleteProject(projectId) {
        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            return;
        }

        try {
            await makeAuthenticatedRequest(`/projects/${projectId}`, {
                method: 'DELETE'
            });

            await this.loadProjects();
            showSuccess('Project deleted successfully');

        } catch (error) {
            console.error('Error deleting project:', error);
            showError('Failed to delete project');
        }
    }

    viewProjectDetails(projectId) {
        const project = this.projects.find(p => p._id === projectId);
        if (!project) return;

        const modalContent = document.getElementById('projectDetailsContent');
        if (!modalContent) return;

        modalContent.innerHTML = this.createProjectDetailsHTML(project);
        document.getElementById('projectDetailsModal').style.display = 'block';
    }

    createProjectDetailsHTML(project) {
        const clientName = project.client ? project.client.name : 'Unknown';
        const developerName = project.developer ? project.developer.name : 'Not assigned';
        const budget = project.budget ? formatCurrency(project.budget) : 'Not set';
        const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Not set';
        const category = project.category || 'Not specified';
        const priority = project.priority ? project.priority.charAt(0).toUpperCase() + project.priority.slice(1) : 'Medium';

        return `
            <div class="project-details">
                <div class="detail-section">
                    <h4>Basic Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <strong>Title:</strong>
                            <span>${escapeHtml(project.title)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Status:</strong>
                            <span>${this.getStatusBadge(project.status)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Client:</strong>
                            <span>${escapeHtml(clientName)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Developer:</strong>
                            <span>${escapeHtml(developerName)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Budget:</strong>
                            <span>${budget}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Deadline:</strong>
                            <span>${deadline}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Category:</strong>
                            <span>${escapeHtml(category)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Priority:</strong>
                            <span>${priority}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Created:</strong>
                            <span>${formatDate(project.createdAt)}</span>
                        </div>
                    </div>
                </div>

                <div class="detail-section">
                    <h4>Description</h4>
                    <div class="description-content">
                        <p>${escapeHtml(project.description || 'No description provided')}</p>
                    </div>
                </div>

                ${project.technologies && project.technologies.length > 0 ? `
                <div class="detail-section">
                    <h4>Technologies</h4>
                    <div class="technologies-list">
                        ${project.technologies.map(tech => `<span class="badge badge-info">${escapeHtml(tech)}</span>`).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }

    closeProjectDetailsModal() {
        document.getElementById('projectDetailsModal').style.display = 'none';
    }

    setupPagination() {
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.currentPage > 1) {
                    this.currentPage--;
                    this.renderProjects();
                    this.updatePagination();
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const totalPages = Math.ceil(this.filteredProjects.length / this.pageSize);
                if (this.currentPage < totalPages) {
                    this.currentPage++;
                    this.renderProjects();
                    this.updatePagination();
                }
            });
        }
    }

    updatePagination() {
        const pageInfo = document.getElementById('pageInfo');
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');

        if (!pageInfo || !prevBtn || !nextBtn) return;

        const totalPages = Math.ceil(this.filteredProjects.length / this.pageSize);
        pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;
        
        prevBtn.disabled = this.currentPage === 1;
        nextBtn.disabled = this.currentPage === totalPages || totalPages === 0;
    }

    setupEventListeners() {
        // Add project form submission
        const addProjectForm = document.getElementById('addProjectForm');
        if (addProjectForm) {
            addProjectForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.createProject();
            });
        }

        // Assign developer form submission
        const assignDeveloperForm = document.getElementById('assignDeveloperForm');
        if (assignDeveloperForm) {
            assignDeveloperForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.assignDeveloper();
            });
        }
    }

    async createProject() {
        const title = document.getElementById('projectTitle')?.value;
        const description = document.getElementById('projectDescription')?.value;
        const client = document.getElementById('projectClient')?.value;
        const budget = document.getElementById('projectBudget')?.value;
        const deadline = document.getElementById('projectDeadline')?.value;
        const technologies = document.getElementById('projectTechnologies')?.value;

        // Validation
        if (!title || !description || !client || !budget) {
            showError('Please fill in all required fields');
            return;
        }

        const formData = {
            title,
            description,
            client,
            budget: parseFloat(budget),
            deadline: deadline || undefined,
            technologies: technologies ? technologies.split(',').map(t => t.trim()).filter(t => t) : [],
            category: document.getElementById('projectCategory')?.value || 'general',
            priority: document.getElementById('projectPriority')?.value || 'medium',
            requireProposal: document.getElementById('requireProposal')?.checked || false
        };

        try {
            const response = await makeAuthenticatedRequest('/projects', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            showSuccess('Project created successfully!');
            closeAddProjectModal();
            await this.loadProjects();

        } catch (error) {
            console.error('Error creating project:', error);
            showError('Failed to create project: ' + (error.message || 'Unknown error'));
        }
    }
}

// Global functions for modal handling
function openAddProjectModal() {
    projectsManagement.populateClientSelect();
    document.getElementById('addProjectModal').style.display = 'block';
}

function closeAddProjectModal() {
    document.getElementById('addProjectModal').style.display = 'none';
    const form = document.getElementById('addProjectForm');
    if (form) form.reset();
}

function closeAssignDeveloperModal() {
    projectsManagement.closeAssignDeveloperModal();
}

function closeProjectDetailsModal() {
    projectsManagement.closeProjectDetailsModal();
}

function filterProjects() {
    projectsManagement.filterProjects();
}

// Initialize projects management
let projectsManagement;

document.addEventListener('DOMContentLoaded', function() {
    projectsManagement = new ProjectsManagement();
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        const addModal = document.getElementById('addProjectModal');
        const assignModal = document.getElementById('assignDeveloperModal');
        const detailsModal = document.getElementById('projectDetailsModal');
        
        if (event.target === addModal) {
            closeAddProjectModal();
        }
        if (event.target === assignModal) {
            closeAssignDeveloperModal();
        }
        if (event.target === detailsModal) {
            closeProjectDetailsModal();
        }
    });
});