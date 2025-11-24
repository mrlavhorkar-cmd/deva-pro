// Settings management functionality
class SettingsManagement {
    constructor() {
        this.settings = {};
        this.init();
    }

    async init() {
        await this.loadSettings();
        await this.loadSystemInfo();
        this.setupEventListeners();
    }

    async loadSettings() {
        try {
            // In a real application, you would fetch settings from your API
            this.settings = {
                general: {
                    platformName: 'Developer Service Provider',
                    platformEmail: 'support@devservice.com',
                    currency: 'USD',
                    timezone: 'IST'
                },
                security: {
                    sessionTimeout: 60,
                    maxLoginAttempts: 5,
                    passwordExpiry: 90,
                    twoFactorAuth: false,
                    ipWhitelist: ''
                },
                notifications: {
                    emailNewUsers: true,
                    emailNewProjects: true,
                    emailProjectUpdates: true,
                    emailSystemAlerts: true,
                    appNewUsers: true,
                    appNewProjects: true,
                    appProjectUpdates: false
                }
            };

            this.populateSettingsForm();

        } catch (error) {
            console.error('Error loading settings:', error);
            showError('Failed to load settings');
        }
    }

    populateSettingsForm() {
        // General Settings
        document.getElementById('platformName').value = this.settings.general.platformName;
        document.getElementById('platformEmail').value = this.settings.general.platformEmail;
        document.getElementById('platformCurrency').value = this.settings.general.currency;
        document.getElementById('timezone').value = this.settings.general.timezone;

        // Security Settings
        document.getElementById('sessionTimeout').value = this.settings.security.sessionTimeout;
        document.getElementById('maxLoginAttempts').value = this.settings.security.maxLoginAttempts;
        document.getElementById('passwordExpiry').value = this.settings.security.passwordExpiry;
        document.getElementById('twoFactorAuth').checked = this.settings.security.twoFactorAuth;
        document.getElementById('ipWhitelist').value = this.settings.security.ipWhitelist;

        // Notification Settings
        document.getElementById('emailNewUsers').checked = this.settings.notifications.emailNewUsers;
        document.getElementById('emailNewProjects').checked = this.settings.notifications.emailNewProjects;
        document.getElementById('emailProjectUpdates').checked = this.settings.notifications.emailProjectUpdates;
        document.getElementById('emailSystemAlerts').checked = this.settings.notifications.emailSystemAlerts;
        document.getElementById('appNewUsers').checked = this.settings.notifications.appNewUsers;
        document.getElementById('appNewProjects').checked = this.settings.notifications.appNewProjects;
        document.getElementById('appProjectUpdates').checked = this.settings.notifications.appProjectUpdates;
    }

    async loadSystemInfo() {
        try {
            const [users, projects] = await Promise.all([
                makeAuthenticatedRequest('/users'),
                makeAuthenticatedRequest('/projects')
            ]);

            const activeUsers = users.filter(user => user.status === 'active').length;
            const activeProjects = projects.filter(project => project.status === 'in-progress').length;
            
            document.getElementById('totalUsersCount').textContent = users.length;
            document.getElementById('activeUsersCount').textContent = activeUsers;
            document.getElementById('totalProjectsCount').textContent = projects.length;
            document.getElementById('activeProjectsCount').textContent = activeProjects;

            this.loadSystemLogs();

        } catch (error) {
            console.error('Error loading system info:', error);
        }
    }

    loadSystemLogs() {
        const logsContainer = document.getElementById('systemLogs');
        
        // Mock system logs
        const logs = [
            { message: 'System started successfully', type: 'success', timestamp: new Date() },
            { message: 'Database connection established', type: 'success', timestamp: new Date(Date.now() - 300000) },
            { message: 'User admin logged in', type: 'info', timestamp: new Date(Date.now() - 600000) },
            { message: 'New project created: E-commerce Website', type: 'info', timestamp: new Date(Date.now() - 1200000) },
            { message: 'Backup completed successfully', type: 'success', timestamp: new Date(Date.now() - 1800000) },
            { message: 'Warning: High memory usage detected', type: 'warning', timestamp: new Date(Date.now() - 2400000) }
        ];

        logsContainer.innerHTML = logs.map(log => `
            <div class="log-entry log-${log.type}">
                [${log.timestamp.toLocaleTimeString()}] ${log.message}
            </div>
        `).join('');
    }

    async saveGeneralSettings() {
        const settings = {
            platformName: document.getElementById('platformName').value,
            platformEmail: document.getElementById('platformEmail').value,
            currency: document.getElementById('platformCurrency').value,
            timezone: document.getElementById('timezone').value
        };

        try {
            // In a real application, you would save these to your API
            this.settings.general = settings;
            showSuccess('General settings saved successfully!');
        } catch (error) {
            console.error('Error saving general settings:', error);
            showError('Failed to save general settings');
        }
    }

    async saveSecuritySettings() {
        const settings = {
            sessionTimeout: parseInt(document.getElementById('sessionTimeout').value),
            maxLoginAttempts: parseInt(document.getElementById('maxLoginAttempts').value),
            passwordExpiry: parseInt(document.getElementById('passwordExpiry').value),
            twoFactorAuth: document.getElementById('twoFactorAuth').checked,
            ipWhitelist: document.getElementById('ipWhitelist').value
        };

        try {
            // In a real application, you would save these to your API
            this.settings.security = settings;
            showSuccess('Security settings saved successfully!');
        } catch (error) {
            console.error('Error saving security settings:', error);
            showError('Failed to save security settings');
        }
    }

    async saveNotificationSettings() {
        const settings = {
            emailNewUsers: document.getElementById('emailNewUsers').checked,
            emailNewProjects: document.getElementById('emailNewProjects').checked,
            emailProjectUpdates: document.getElementById('emailProjectUpdates').checked,
            emailSystemAlerts: document.getElementById('emailSystemAlerts').checked,
            appNewUsers: document.getElementById('appNewUsers').checked,
            appNewProjects: document.getElementById('appNewProjects').checked,
            appProjectUpdates: document.getElementById('appProjectUpdates').checked
        };

        try {
            // In a real application, you would save these to your API
            this.settings.notifications = settings;
            showSuccess('Notification settings saved successfully!');
        } catch (error) {
            console.error('Error saving notification settings:', error);
            showError('Failed to save notification settings');
        }
    }

    async backupDatabase() {
        try {
            // Mock backup process
            this.showLoading('Creating database backup...');
            
            setTimeout(() => {
                const now = new Date().toLocaleString();
                document.getElementById('lastBackup').textContent = now;
                showSuccess('Database backup completed successfully!');
                
                // Add to logs
                this.addSystemLog('Database backup completed', 'success');
            }, 2000);

        } catch (error) {
            console.error('Error backing up database:', error);
            showError('Failed to backup database');
        }
    }

    async clearCache() {
        try {
            // Mock cache clearing process
            this.showLoading('Clearing cache...');
            
            setTimeout(() => {
                showSuccess('Cache cleared successfully!');
                this.addSystemLog('Cache cleared', 'success');
            }, 1000);

        } catch (error) {
            console.error('Error clearing cache:', error);
            showError('Failed to clear cache');
        }
    }

    async runMaintenance() {
        try {
            this.showLoading('Running system maintenance...');
            
            setTimeout(() => {
                showSuccess('System maintenance completed successfully!');
                this.addSystemLog('System maintenance completed', 'success');
            }, 3000);

        } catch (error) {
            console.error('Error running maintenance:', error);
            showError('Failed to run maintenance');
        }
    }

    async resetSystem() {
        if (!confirm('Are you sure you want to reset the system? This will clear all temporary data and cache.')) {
            return;
        }

        try {
            this.showLoading('Resetting system...');
            
            setTimeout(() => {
                showSuccess('System reset completed successfully!');
                this.addSystemLog('System reset completed', 'warning');
            }, 2000);

        } catch (error) {
            console.error('Error resetting system:', error);
            showError('Failed to reset system');
        }
    }

    addSystemLog(message, type) {
        const logsContainer = document.getElementById('systemLogs');
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${type}`;
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        logsContainer.insertBefore(logEntry, logsContainer.firstChild);
        
        // Keep only last 10 logs
        if (logsContainer.children.length > 10) {
            logsContainer.removeChild(logsContainer.lastChild);
        }
    }

    showLoading(message) {
        // You can implement a loading indicator here
        console.log('Loading:', message);
    }

    setupEventListeners() {
        // Form submissions
        document.getElementById('generalSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGeneralSettings();
        });

        document.getElementById('securitySettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSecuritySettings();
        });

        document.getElementById('notificationSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNotificationSettings();
        });
    }
}

// Tab functionality
function openTab(tabName) {
    // Hide all tab contents
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }

    // Remove active class from all tab buttons
    const tabButtons = document.getElementsByClassName('tab-btn');
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }

    // Show the specific tab content
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to the button that opened the tab
    event.currentTarget.classList.add('active');
}

// Global functions
function saveGeneralSettings() {
    settingsManagement.saveGeneralSettings();
}

function saveSecuritySettings() {
    settingsManagement.saveSecuritySettings();
}

function saveNotificationSettings() {
    settingsManagement.saveNotificationSettings();
}

function backupDatabase() {
    settingsManagement.backupDatabase();
}

function clearCache() {
    settingsManagement.clearCache();
}

function runMaintenance() {
    settingsManagement.runMaintenance();
}

function resetSystem() {
    settingsManagement.resetSystem();
}

// Initialize settings management
let settingsManagement;

document.addEventListener('DOMContentLoaded', function() {
    settingsManagement = new SettingsManagement();
});