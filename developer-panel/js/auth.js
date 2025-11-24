// Developer Authentication
class DeveloperAuth {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
    }

    checkAuthentication() {
        const token = localStorage.getItem('token');
        const userType = localStorage.getItem('userType');
        
        console.log('🔐 Developer Auth Check:', { 
            hasToken: !!token, 
            userType: userType 
        });

        if (!token || userType !== 'developer') {
            console.log('❌ Not authenticated as developer, redirecting...');
            this.redirectToLogin();
            return;
        }

        this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        this.updateUI();
        console.log('✅ Authenticated as developer:', this.currentUser.name);
    }

    updateUI() {
        // Update user name in various places
        const userNameElements = document.querySelectorAll('#sidebarUserName, #headerUserName, #welcomeName');
        userNameElements.forEach(element => {
            if (element) element.textContent = this.currentUser.name || 'Developer';
        });

        // Update user avatar if available
        const userAvatar = document.querySelector('.user-avatar img');
        if (userAvatar && this.currentUser.profile?.avatar) {
            userAvatar.src = this.currentUser.profile.avatar;
        }
    }

    setupEventListeners() {
        // Logout functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Mobile menu toggle
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                document.querySelector('.sidebar').classList.toggle('active');
            });
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            const sidebar = document.querySelector('.sidebar');
            const menuToggle = document.getElementById('menuToggle');
            
            if (window.innerWidth <= 1024 && 
                sidebar.classList.contains('active') &&
                !sidebar.contains(e.target) &&
                !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('token');
            localStorage.removeItem('userType');
            localStorage.removeItem('user');
            this.redirectToLogin();
        }
    }

    redirectToLogin() {
        window.location.href = '/';
    }

    // API helper function
    async makeAuthenticatedRequest(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const defaultOptions = {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        };

        const response = await fetch(`http://localhost:3000/api${endpoint}`, {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        });

        if (response.status === 401) {
            this.logout();
            throw new Error('Authentication failed');
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'API request failed');
        }

        return response.json();
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!localStorage.getItem('token') && localStorage.getItem('userType') === 'developer';
    }

    // Get current user data
    getCurrentUser() {
        return this.currentUser;
    }

    // Update user profile
    async updateProfile(profileData) {
        try {
            const response = await this.makeAuthenticatedRequest('/auth/profile', {
                method: 'PUT',
                body: JSON.stringify({ profile: profileData })
            });

            this.currentUser = { ...this.currentUser, ...response.user };
            localStorage.setItem('user', JSON.stringify(this.currentUser));
            this.updateUI();

            return response;
        } catch (error) {
            console.error('Profile update error:', error);
            throw error;
        }
    }
}

// Initialize auth when DOM is loaded
let developerAuth;
document.addEventListener('DOMContentLoaded', function() {
    developerAuth = new DeveloperAuth();
    
    // Add fade-in animation to main content
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.classList.add('fade-in');
    }
});