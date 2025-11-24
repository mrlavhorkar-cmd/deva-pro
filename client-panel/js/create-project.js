// Create Project functionality
class CreateProjectPage {
    constructor() {
        this.technologies = [];
        this.files = [];
        this.isEditMode = false;
        this.editProjectId = null;
        this.init();
    }

    init() {
        this.setupTechnologyInput();
        this.setupFileUpload();
        this.checkEditMode();
        this.setupFormSubmission();
    }

    setupTechnologyInput() {
        const technologyInput = document.getElementById('technologyInput');
        const tagsContainer = document.getElementById('technologyTags');

        technologyInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = technologyInput.value.trim();
                if (value && !this.technologies.includes(value)) {
                    this.addTechnology(value);
                    technologyInput.value = '';
                }
            }
        });

        technologyInput.addEventListener('blur', () => {
            const value = technologyInput.value.trim();
            if (value && !this.technologies.includes(value)) {
                this.addTechnology(value);
                technologyInput.value = '';
            }
        });
    }

    addTechnology(tech) {
        this.technologies.push(tech);
        this.renderTechnologies();
    }

    removeTechnology(tech) {
        this.technologies = this.technologies.filter(t => t !== tech);
        this.renderTechnologies();
    }

    renderTechnologies() {
        const tagsContainer = document.getElementById('technologyTags');
        tagsContainer.innerHTML = this.technologies.map(tech => `
            <span class="tag">
                ${this.escapeHtml(tech)}
                <span class="tag-remove" onclick="createProjectPage.removeTechnology('${tech}')">×</span>
            </span>
        `).join('');
    }

    setupFileUpload() {
        const fileInput = document.getElementById('projectFiles');
        const fileList = document.getElementById('fileList');

        fileInput.addEventListener('change', (e) => {
            this.files = Array.from(e.target.files);
            this.renderFileList();
        });
    }

    renderFileList() {
        const fileList = document.getElementById('fileList');
        fileList.innerHTML = this.files.map((file, index) => `
            <div class="file-item">
                <span>${file.name}</span>
                <button type="button" onclick="createProjectPage.removeFile(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    removeFile(index) {
        this.files.splice(index, 1);
        this.renderFileList();
    }

    checkEditMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('edit');
        
        if (editId) {
            this.isEditMode = true;
            this.editProjectId = editId;
            this.loadProjectForEdit(editId);
        }
    }

    async loadProjectForEdit(projectId) {
        try {
            const project = await makeAuthenticatedRequest(`/projects/${projectId}`);
            this.populateForm(project);
        } catch (error) {
            console.error('Error loading project for edit:', error);
            this.showError('Failed to load project data');
        }
    }

    populateForm(project) {
        document.getElementById('projectTitle').value = project.title || '';
        document.getElementById('projectDescription').value = project.description || '';
        document.getElementById('projectBudget').value = project.budget || '';
        document.getElementById('projectDeadline').value = project.deadline ? project.deadline.split('T')[0] : '';
        document.getElementById('projectCategory').value = project.category || '';
        document.getElementById('projectPriority').value = project.priority || 'medium';

        if (project.technologies) {
            this.technologies = project.technologies;
            this.renderTechnologies();
        }

        // Update UI for edit mode
        document.querySelector('h1').textContent = 'Edit Project';
        document.querySelector('.page-header h2').textContent = 'Edit Project';
        document.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Update Project';
    }

    setupFormSubmission() {
        const form = document.getElementById('projectForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    async handleFormSubmit() {
        const formData = {
            title: document.getElementById('projectTitle').value,
            description: document.getElementById('projectDescription').value,
            budget: parseInt(document.getElementById('projectBudget').value) || 0,
            deadline: document.getElementById('projectDeadline').value || null,
            category: document.getElementById('projectCategory').value,
            priority: document.getElementById('projectPriority').value,
            technologies: this.technologies,
            requireProposal: document.getElementById('requireProposal').checked
        };

        // Validate required fields
        if (!formData.title || !formData.description) {
            this.showError('Please fill in all required fields');
            return;
        }

        try {
            if (this.isEditMode) {
                await makeAuthenticatedRequest(`/projects/${this.editProjectId}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData)
                });
                this.showSuccess('Project updated successfully!');
            } else {
                await makeAuthenticatedRequest('/projects', {
                    method: 'POST',
                    body: JSON.stringify(formData)
                });
                this.showSuccess('Project created successfully!');
            }

            // Redirect to projects page after short delay
            setTimeout(() => {
                window.location.href = 'projects.html';
            }, 1500);

        } catch (error) {
            console.error('Error saving project:', error);
            this.showError('Failed to save project. Please try again.');
        }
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

// Initialize create project page
let createProjectPage;
document.addEventListener('DOMContentLoaded', function() {
    createProjectPage = new CreateProjectPage();
});