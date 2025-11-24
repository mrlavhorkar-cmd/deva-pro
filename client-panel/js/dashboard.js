// Client Dashboard functionality
class ClientDashboard {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadStats();
        await this.loadRecentProjects();
        await this.loadActiveDevelopers();
    }

    async loadStats() {
        try {
            const projects = await makeAuthenticatedRequest('/projects');
            
            const total = projects.length;
            const active = projects.filter(p => p.status === 'in-progress').length;
            const completed = projects.filter(p => p.status === 'completed').length;
            const totalSpent = projects
                .filter(p => p.status === 'completed')
                .reduce((sum, project) => sum + (project.budget || 0), 0);

            document.getElementById('totalProjects').textContent = total;
            document.getElementById('activeProjects').textContent = active;
            document.getElementById('completedProjects').textContent = completed;
            document.getElementById('totalSpent').textContent = `$${totalSpent}`;

        } catch (error) {
            console.error('Error loading stats:', error);
            this.showError('Failed to load statistics');
        }
    }

    async loadRecentProjects() {
        try {
            const projects = await makeAuthenticatedRequest('/projects');
            const recentProjects = projects.slice(0, 6);
            
            const projectsGrid = document.getElementById('recentProjects');
            projectsGrid.innerHTML = '';

            if (recentProjects.length === 0) {
                projectsGrid.innerHTML = `
                    <div class="empty-state">
                        <p>No projects yet. <a href="create-project.html">Create your first project!</a></p>
                    </div>
                `;
                return;
            }

            recentProjects.forEach(project => {
                const projectCard = this.createProjectCard(project);
                projectsGrid.appendChild(projectCard);
            });

        } catch (error) {
            console.error('Error loading projects:', error);
            this.showError('Failed to load projects');
        }
    }

    async loadActiveDevelopers() {
        try {
            const developers = await makeAuthenticatedRequest('/developers');
            const activeDevelopers = developers.slice(0, 4);
            
            const developersGrid = document.getElementById('activeDevelopers');
            developersGrid.innerHTML = '';

            activeDevelopers.forEach(developer => {
                const developerCard = this.createDeveloperCard(developer);
                developersGrid.appendChild(developerCard);
            });

        } catch (error) {
            console.error('Error loading developers:', error);
            // Don't show error for developers as it's secondary content
        }
    }

    createProjectCard(project) {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.onclick = () => this.viewProject(project._id);
        
        card.innerHTML = `
            <div class="project-header">
                <div class="project-title">${this.escapeHtml(project.title)}</div>
                <div class="project-status status-${project.status}">${this.formatStatus(project.status)}</div>
            </div>
            <div class="project-description">${this.escapeHtml(project.description || 'No description provided')}</div>
            <div class="project-footer">
                <div class="project-budget">$${project.budget || 'N/A'}</div>
                <div class="project-date">${new Date(project.createdAt).toLocaleDateString()}</div>
            </div>
        `;
        
        return card;
    }

    createDeveloperCard(developer) {
        const card = document.createElement('div');
        card.className = 'developer-card';
        card.onclick = () => this.viewDeveloper(developer._id);
        
        const skills = developer.profile?.skills?.slice(0, 3) || [];
        
        card.innerHTML = `
            <div class="developer-avatar">
                <i class="fas fa-laptop-code"></i>
            </div>
            <div class="developer-name">${this.escapeHtml(developer.name)}</div>
            <div class="developer-title">${developer.profile?.experience || 'Full Stack Developer'}</div>
            <div class="developer-skills">
                ${skills.map(skill => `<span class="skill-tag">${this.escapeHtml(skill)}</span>`).join('')}
            </div>
            <div class="developer-meta">
                <span>$${developer.profile?.hourlyRate || '50'}/hr</span>
                <span>⭐ 4.8</span>
            </div>
        `;
        
        return card;
    }

    viewProject(projectId) {
        window.location.href = `project-details.html?id=${projectId}`;
    }

    viewDeveloper(developerId) {
        // Navigate to developer details or open modal
        console.log('View developer:', developerId);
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
        // You can implement a toast notification system here
        console.error('Error:', message);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new ClientDashboard();
});