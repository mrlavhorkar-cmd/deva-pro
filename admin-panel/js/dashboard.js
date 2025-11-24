// Dashboard functionality
class AdminDashboard {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadStats();
        await this.loadRecentActivity();
        await this.loadCharts();
    }

    async loadStats() {
        try {
            const [users, projects] = await Promise.all([
                makeAuthenticatedRequest('/users'),
                makeAuthenticatedRequest('/projects')
            ]);

            const clients = users.filter(user => user.userType === 'client').length;
            const developers = users.filter(user => user.userType === 'developer').length;
            const completedProjects = projects.filter(project => project.status === 'completed').length;
            const activeProjects = projects.filter(project => project.status === 'in-progress').length;

            document.getElementById('totalUsers').textContent = users.length;
            document.getElementById('totalProjects').textContent = projects.length;
            document.getElementById('totalClients').textContent = clients;
            document.getElementById('totalDevelopers').textContent = developers;
            document.getElementById('completedProjects').textContent = completedProjects;
            document.getElementById('activeProjects').textContent = activeProjects;

        } catch (error) {
            console.error('Error loading stats:', error);
            showError('Failed to load statistics');
        }
    }

    async loadRecentActivity() {
        try {
            const projects = await makeAuthenticatedRequest('/projects');
            const recentProjects = projects.slice(0, 5);
            
            const activityList = document.getElementById('recentActivity');
            activityList.innerHTML = '';

            if (recentProjects.length === 0) {
                activityList.innerHTML = '<p class="empty-text">No recent activity</p>';
                return;
            }

            recentProjects.forEach(project => {
                const activityItem = this.createActivityItem(project);
                activityList.appendChild(activityItem);
            });

        } catch (error) {
            console.error('Error loading activity:', error);
        }
    }

    createActivityItem(project) {
        const item = document.createElement('div');
        item.className = 'activity-item';
        
        const icon = document.createElement('div');
        icon.className = 'activity-icon';
        icon.innerHTML = '<i class="fas fa-project-diagram"></i>';
        
        const content = document.createElement('div');
        content.className = 'activity-content';
        
        const message = document.createElement('p');
        message.textContent = `New project "${project.title}" created by ${project.client?.name || 'Client'}`;
        
        const time = document.createElement('div');
        time.className = 'activity-time';
        time.textContent = formatDate(project.createdAt);
        
        content.appendChild(message);
        content.appendChild(time);
        
        item.appendChild(icon);
        item.appendChild(content);
        
        return item;
    }

    async loadCharts() {
        try {
            const [users, projects] = await Promise.all([
                makeAuthenticatedRequest('/users'),
                makeAuthenticatedRequest('/projects')
            ]);

            this.createProjectsChart(projects);
            this.createUsersChart(users);

        } catch (error) {
            console.error('Error loading charts:', error);
        }
    }

    createProjectsChart(projects) {
        const ctx = document.getElementById('projectsChart').getContext('2d');
        
        const statusCounts = {
            'pending': projects.filter(p => p.status === 'pending').length,
            'in-progress': projects.filter(p => p.status === 'in-progress').length,
            'completed': projects.filter(p => p.status === 'completed').length,
            'cancelled': projects.filter(p => p.status === 'cancelled').length
        };

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
                datasets: [{
                    data: [
                        statusCounts.pending,
                        statusCounts['in-progress'],
                        statusCounts.completed,
                        statusCounts.cancelled
                    ],
                    backgroundColor: [
                        '#ffc107',
                        '#17a2b8',
                        '#28a745',
                        '#dc3545'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createUsersChart(users) {
        const ctx = document.getElementById('usersChart').getContext('2d');
        
        const userTypes = {
            'client': users.filter(u => u.userType === 'client').length,
            'developer': users.filter(u => u.userType === 'developer').length,
            'admin': users.filter(u => u.userType === 'admin').length
        };

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Clients', 'Developers', 'Admins'],
                datasets: [{
                    data: [userTypes.client, userTypes.developer, userTypes.admin],
                    backgroundColor: [
                        '#3498db',
                        '#2ecc71',
                        '#e74c3c'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

// Modal functions
function openAddUserModal() {
    document.getElementById('addUserModal').style.display = 'block';
}

function closeAddUserModal() {
    document.getElementById('addUserModal').style.display = 'none';
    document.getElementById('addUserForm').reset();
}

// Add user form submission
document.getElementById('addUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        password: document.getElementById('userPassword').value,
        userType: document.getElementById('userType').value
    };

    try {
        const response = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            showSuccess('User created successfully!');
            closeAddUserModal();
            // Refresh the dashboard
            window.location.reload();
        } else {
            const error = await response.json();
            showError(error.message || 'Error creating user');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error creating user');
    }
});

function generateReports() {
    showSuccess('Report generation feature will be implemented soon!');
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new AdminDashboard();
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('addUserModal');
        if (event.target === modal) {
            closeAddUserModal();
        }
    });
});

