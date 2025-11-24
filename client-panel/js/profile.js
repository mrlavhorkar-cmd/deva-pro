// Profile page functionality
class ProfilePage {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.loadUserData();
        this.setupEventListeners();
        this.setupFormSubmissions();
    }

    async loadUserData() {
        try {
            const userData = localStorage.getItem('user');
            if (userData) {
                this.currentUser = JSON.parse(userData);
                this.populateForms();
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    populateForms() {
        if (!this.currentUser) return;

        // Personal Info
        document.getElementById('fullName').value = this.currentUser.name || '';
        document.getElementById('email').value = this.currentUser.email || '';
        
        // Load additional profile data from localStorage
        const profileData = JSON.parse(localStorage.getItem('profileData') || '{}');
        
        // Personal Info
        document.getElementById('phone').value = profileData.phone || '';
        document.getElementById('location').value = profileData.location || '';
        document.getElementById('bio').value = profileData.bio || '';

        // Company Info
        document.getElementById('companyName').value = profileData.company?.companyName || '';
        document.getElementById('companyWebsite').value = profileData.company?.companyWebsite || '';
        document.getElementById('industry').value = profileData.company?.industry || '';
        document.getElementById('companySize').value = profileData.company?.companySize || '';

        // Security
        document.getElementById('twoFactor').checked = profileData.security?.twoFactorEnabled || false;
        document.getElementById('loginAlerts').checked = profileData.security?.loginAlertsEnabled || false;

        // Notifications
        const notifications = profileData.notifications || {};
        document.getElementById('projectUpdates').checked = notifications.projectUpdates !== false;
        document.getElementById('developerMessages').checked = notifications.developerMessages !== false;
        document.getElementById('milestoneCompletion').checked = notifications.milestoneCompletion || false;
        document.getElementById('emailProjectUpdates').checked = notifications.emailProjectUpdates !== false;
        document.getElementById('emailMarketing').checked = notifications.emailMarketing || false;
        document.getElementById('emailNewsletter').checked = notifications.emailNewsletter !== false;
    }

    setupEventListeners() {
        // Tab switching
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.showTab(tabName);
            });
        });
    }

    setupFormSubmissions() {
        // Personal Info Form
        document.getElementById('personalForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updatePersonalInfo();
        });

        // Company Info Form
        document.getElementById('companyForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updateCompanyInfo();
        });

        // Security Form
        document.getElementById('securityForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updateSecurity();
        });

        // Notifications Form
        document.getElementById('notificationsForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updateNotifications();
        });
    }

    showTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Remove active class from all menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected tab
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Activate corresponding menu item
        document.querySelector(`.menu-item[onclick*="${tabName}"]`).classList.add('active');
    }

    async updatePersonalInfo() {
        const formData = {
            name: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            location: document.getElementById('location').value,
            bio: document.getElementById('bio').value
        };

        try {
            // Update user data in localStorage
            this.currentUser = { ...this.currentUser, ...formData };
            localStorage.setItem('user', JSON.stringify(this.currentUser));
            
            // Update profile data
            const profileData = JSON.parse(localStorage.getItem('profileData') || '{}');
            profileData.phone = formData.phone;
            profileData.location = formData.location;
            profileData.bio = formData.bio;
            localStorage.setItem('profileData', JSON.stringify(profileData));
            
            // Update the header name
            const clientNameElements = document.querySelectorAll('#clientName');
            clientNameElements.forEach(element => {
                element.textContent = formData.name;
            });

            this.showSuccess('Personal information updated successfully!');
        } catch (error) {
            console.error('Error updating personal info:', error);
            this.showError('Failed to update personal information');
        }
    }

    async updateCompanyInfo() {
        const formData = {
            companyName: document.getElementById('companyName').value,
            companyWebsite: document.getElementById('companyWebsite').value,
            industry: document.getElementById('industry').value,
            companySize: document.getElementById('companySize').value
        };

        try {
            // Save to localStorage
            const profileData = JSON.parse(localStorage.getItem('profileData') || '{}');
            profileData.company = formData;
            localStorage.setItem('profileData', JSON.stringify(profileData));

            this.showSuccess('Company information updated successfully!');
        } catch (error) {
            console.error('Error updating company info:', error);
            this.showError('Failed to update company information');
        }
    }

    async updateSecurity() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (newPassword && newPassword !== confirmPassword) {
            this.showError('New passwords do not match');
            return;
        }

        if (newPassword && newPassword.length < 6) {
            this.showError('Password must be at least 6 characters long');
            return;
        }

        try {
            // In a real app, you would make an API call to change password
            if (newPassword) {
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                this.showSuccess('Password updated successfully!');
            }

            // Update security preferences
            const twoFactor = document.getElementById('twoFactor').checked;
            const loginAlerts = document.getElementById('loginAlerts').checked;

            const securityData = {
                twoFactorEnabled: twoFactor,
                loginAlertsEnabled: loginAlerts
            };

            const profileData = JSON.parse(localStorage.getItem('profileData') || '{}');
            profileData.security = securityData;
            localStorage.setItem('profileData', JSON.stringify(profileData));

            // Clear password fields
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';

        } catch (error) {
            console.error('Error updating security:', error);
            this.showError('Failed to update security settings');
        }
    }

    async updateNotifications() {
        const notificationPreferences = {
            projectUpdates: document.getElementById('projectUpdates').checked,
            developerMessages: document.getElementById('developerMessages').checked,
            milestoneCompletion: document.getElementById('milestoneCompletion').checked,
            emailProjectUpdates: document.getElementById('emailProjectUpdates').checked,
            emailMarketing: document.getElementById('emailMarketing').checked,
            emailNewsletter: document.getElementById('emailNewsletter').checked
        };

        try {
            // Save to localStorage
            const profileData = JSON.parse(localStorage.getItem('profileData') || '{}');
            profileData.notifications = notificationPreferences;
            localStorage.setItem('profileData', JSON.stringify(profileData));

            this.showSuccess('Notification preferences updated successfully!');
        } catch (error) {
            console.error('Error updating notifications:', error);
            this.showError('Failed to update notification preferences');
        }
    }

    addPaymentMethod() {
        // Implement payment method addition
        alert('Payment method feature coming soon!');
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }
}

// Global functions for HTML onclick handlers
function showTab(tabName) {
    profilePage.showTab(tabName);
}

function addPaymentMethod() {
    profilePage.addPaymentMethod();
}

// Initialize profile page
let profilePage;
document.addEventListener('DOMContentLoaded', function() {
    profilePage = new ProfilePage();
});