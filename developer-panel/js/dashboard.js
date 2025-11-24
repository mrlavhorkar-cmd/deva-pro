// Developer Dashboard Functionality
class DeveloperDashboard {
    constructor() {
        this.auth = developerAuth;
        this.stats = {
            totalEarnings: 0,
            activeProjects: 0,
            completedProjects: 0,
            skillsCount: 0
        };
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadDashboardData();
        this.setupEventListeners();
        this.initializeCharts();
    }

    async loadDashboardData() {
        try {
            // Load projects
            const projects = await this.auth.makeAuthenticatedRequest('/projects');
            this.projects = projects;
            
            // Load available projects count
            const availableProjects = await this.auth.makeAuthenticatedRequest('/projects/available');
            
            // Load developer profile for skills count
            const developer = await this.auth.makeAuthenticatedRequest('/developers/' + this.auth.currentUser.id);
            
            this.updateStats(projects, availableProjects, developer);
            this.renderActiveProjects(projects);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showError('Failed to load dashboard data');
        }
    }

    updateStats(projects, availableProjects, developer) {
        // Calculate stats from projects
        const activeProjects = projects.filter(p => 
            p.status === 'in-progress' || p.status === 'assigned'
        ).length;
        
        const completedProjects = projects.filter(p => 
            p.status === 'completed'
        ).length;

        const totalEarnings = projects
            .filter(p => p.status === 'completed')
            .reduce((sum, project) => sum + (project.budget || 0), 0);

        const skillsCount = developer.profile?.skills?.length || 0;

        // Update UI
        this.updateStatElement('totalEarnings', `₹${totalEarnings.toLocaleString()}`);
        this.updateStatElement('activeProjects', activeProjects);
        this.updateStatElement('completedProjects', completedProjects);
        this.updateStatElement('skillsCount', skillsCount);

        // Update action badges
        this.updateActionBadges(availableProjects.length);
    }

    updateStatElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
            element.classList.add('slide-up');
        }
    }

    updateActionBadges(availableProjectsCount) {
        const findWorkBadge = document.querySelector('.action-card:nth-child(1) .action-badge');
        if (findWorkBadge && availableProjectsCount > 0) {
            findWorkBadge.textContent = `${availableProjectsCount} new`;
        }
    }

    renderActiveProjects(projects) {
        const activeProjectsList = document.getElementById('activeProjectsList');
        if (!activeProjectsList) return;

        const activeProjects = projects
            .filter(p => p.status === 'in-progress' || p.status === 'assigned')
            .slice(0, 3);

        if (activeProjects.length === 0) {
            activeProjectsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-briefcase"></i>
                    <h4>No Active Projects</h4>
                    <p>Start by finding new projects that match your skills</p>
                    <button class="btn-primary" onclick="window.location.href='available-projects.html'">
                        Find Projects
                    </button>
                </div>
            `;
            return;
        }

        activeProjectsList.innerHTML = activeProjects.map(project => `
            <div class="project-item fade-in">
                <div class="project-info">
                    <h4>${this.escapeHtml(project.title)}</h4>
                    <div class="project-meta">
                        <span>Client: ${project.client?.name || 'Unknown'}</span>
                        <span>Budget: ₹${project.budget?.toLocaleString() || '0'}</span>
                        <span>Deadline: ${project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Flexible'}</span>
                    </div>
                </div>
                <div class="project-actions">
                    <span class="project-status status-${project.status === 'in-progress' ? 'in-progress' : 'pending'}">
                        ${this.formatStatus(project.status)}
                    </span>
                    <button class="btn-action primary" onclick="developerDashboard.viewProject('${project._id}')">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </div>
            </div>
        `).join('');
    }

    viewProject(projectId) {
        window.location.href = `project-details.html?id=${projectId}`;
    }

    initializeCharts() {
        // Initialize any charts if needed
        // This would typically use a charting library like Chart.js
        console.log('Charts initialized');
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
        alert('Error: ' + message);
    }

    showSuccess(message) {
        // You can implement a toast notification system here
        console.log('Success:', message);
    }

    setupEventListeners() {
        // Add any additional event listeners here
    }
}

// Initialize dashboard
let developerDashboard;
document.addEventListener('DOMContentLoaded', function() {
    developerDashboard = new DeveloperDashboard();
});

