// Profile Page Functionality
class ProfilePage {
    constructor() {
        this.auth = developerAuth;
        this.user = null;
        this.portfolioProjects = [];
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        this.user = this.auth.getCurrentUser();
        await this.loadPortfolioProjects();
        this.setupEventListeners();
        this.populateForms();
        this.updateProfileStats();
    }

    async loadPortfolioProjects() {
        try {
            // Mock portfolio projects
            this.portfolioProjects = [
                {
                    id: '1',
                    title: 'E-commerce Platform',
                    description: 'A full-stack e-commerce solution with React and Node.js',
                    technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
                    image: 'https://via.placeholder.com/300x200?text=E-commerce+Platform',
                    link: 'https://example.com'
                },
                {
                    id: '2',
                    title: 'Task Management App',
                    description: 'A collaborative task management application with real-time updates',
                    technologies: ['Vue.js', 'Firebase', 'Tailwind CSS'],
                    image: 'https://via.placeholder.com/300x200?text=Task+Manager',
                    link: 'https://example.com'
                },
                {
                    id: '3',
                    title: 'Weather Dashboard',
                    description: 'A responsive weather dashboard with location-based forecasts',
                    technologies: ['JavaScript', 'API Integration', 'Chart.js'],
                    image: 'https://via.placeholder.com/300x200?text=Weather+App',
                    link: 'https://example.com'
                }
            ];

            this.renderPortfolioProjects();

        } catch (error) {
            console.error('Error loading portfolio projects:', error);
        }
    }

    populateForms() {
        // Personal Info
        document.getElementById('firstName').value = this.user.name?.split(' ')[0] || '';
        document.getElementById('lastName').value = this.user.name?.split(' ').slice(1).join(' ') || '';
        document.getElementById('email').value = this.user.email || '';
        document.getElementById('phone').value = this.user.profile?.phone || '';
        document.getElementById('location').value = this.user.profile?.location || '';
        document.getElementById('bio').value = this.user.profile?.bio || '';

        // Professional Info
        document.getElementById('jobTitle').value = this.user.profile?.jobTitle || 'Full Stack Developer';
        document.getElementById('hourlyRate').value = this.user.profile?.hourlyRate || 500;
        document.getElementById('experience').value = this.user.profile?.experience || 3;
        document.getElementById('specialization').value = this.user.profile?.specialization || 'fullstack';
        document.getElementById('availability').value = this.user.profile?.availability || 'full-time';

        // Update profile display
        this.updateProfileDisplay();
    }

    updateProfileDisplay() {
        document.getElementById('profileName').textContent = this.user.name || 'Developer Name';
        document.getElementById('profileTitle').textContent = this.user.profile?.jobTitle || 'Full Stack Developer';
        document.getElementById('headerUserName').textContent = this.user.name || 'Developer User';
        document.getElementById('sidebarUserName').textContent = this.user.name || 'Developer';
    }

    updateProfileStats() {
        // Mock stats - in real app, these would come from API
        document.getElementById('profileProjects').textContent = '12';
        document.getElementById('profileRating').textContent = '4.8';
        document.getElementById('profileExperience').textContent = this.user.profile?.experience || '3';
    }

    renderPortfolioProjects() {
        const portfolioGrid = document.getElementById('portfolioGrid');
        if (!portfolioGrid) return;

        portfolioGrid.innerHTML = this.portfolioProjects.map(project => `
            <div class="portfolio-item">
                <div class="portfolio-image">
                    <img src="${project.image}" alt="${this.escapeHtml(project.title)}">
                    <div class="portfolio-overlay">
                        <button class="btn-action" onclick="profilePage.viewProject('${project.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action" onclick="profilePage.editProject('${project.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action" onclick="profilePage.deleteProject('${project.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="portfolio-content">
                    <h5>${this.escapeHtml(project.title)}</h5>
                    <p>${this.escapeHtml(project.description)}</p>
                    <div class="portfolio-technologies">
                        ${project.technologies.map(tech => `
                            <span class="tech-tag">${this.escapeHtml(tech)}</span>
                        `).join('')}
                    </div>
                    ${project.link ? `
                        <a href="${project.link}" target="_blank" class="project-link">
                            <i class="fas fa-external-link-alt"></i>
                            View Project
                        </a>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    showTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Remove active class from all nav items
        document.querySelectorAll('.profile-nav .nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected tab
        const selectedTab = document.getElementById(`${tabName}-tab`);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }

        // Activate corresponding nav item
        const navItem = document.querySelector(`.profile-nav .nav-item[onclick="profilePage.showTab('${tabName}')"]`);
        if (navItem) {
            navItem.classList.add('active');
        }
    }

    async savePersonalInfo(formData) {
        try {
            const updatedUser = {
                name: `${formData.firstName} ${formData.lastName}`.trim(),
                profile: {
                    ...this.user.profile,
                    phone: formData.phone,
                    location: formData.location,
                    bio: formData.bio
                }
            };

            await this.auth.updateProfile(updatedUser.profile);
            this.user = { ...this.user, ...updatedUser };
            this.updateProfileDisplay();

            this.showSuccess('Personal information updated successfully!');

        } catch (error) {
            console.error('Error updating personal info:', error);
            this.showError('Failed to update personal information');
        }
    }

    async saveProfessionalInfo(formData) {
        try {
            const updatedProfile = {
                ...this.user.profile,
                jobTitle: formData.jobTitle,
                hourlyRate: parseInt(formData.hourlyRate),
                experience: parseFloat(formData.experience),
                specialization: formData.specialization,
                availability: formData.availability
            };

            await this.auth.updateProfile(updatedProfile);
            this.user.profile = updatedProfile;
            this.updateProfileDisplay();

            this.showSuccess('Professional information updated successfully!');

        } catch (error) {
            console.error('Error updating professional info:', error);
            this.showError('Failed to update professional information');
        }
    }

    async saveSecuritySettings(formData) {
        try {
            if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
                this.showError('New passwords do not match');
                return;
            }

            if (formData.newPassword && formData.newPassword.length < 6) {
                this.showError('New password must be at least 6 characters long');
                return;
            }

            // In real app, you would make API call to update password
            if (formData.newPassword) {
                // await this.auth.changePassword(formData.currentPassword, formData.newPassword);
                this.showSuccess('Password updated successfully!');
            }

            // Save security preferences
            const updatedProfile = {
                ...this.user.profile,
                security: {
                    twoFactor: formData.twoFactor,
                    loginAlerts: formData.loginAlerts,
                    sessionTimeout: formData.sessionTimeout
                }
            };

            await this.auth.updateProfile(updatedProfile);

            this.showSuccess('Security settings updated successfully!');

        } catch (error) {
            console.error('Error updating security settings:', error);
            this.showError('Failed to update security settings');
        }
    }

    async savePreferences(formData) {
        try {
            const updatedProfile = {
                ...this.user.profile,
                preferences: {
                    notifications: {
                        projects: formData.notifyProjects,
                        messages: formData.notifyMessages,
                        payments: formData.notifyPayments,
                        updates: formData.notifyUpdates
                    },
                    email: {
                        digest: formData.emailDigest,
                        promotions: formData.emailPromotions,
                        newsletter: formData.emailNewsletter
                    },
                    display: {
                        theme: formData.theme,
                        language: formData.language
                    }
                }
            };

            await this.auth.updateProfile(updatedProfile);
            this.showSuccess('Preferences saved successfully!');

        } catch (error) {
            console.error('Error saving preferences:', error);
            this.showError('Failed to save preferences');
        }
    }

    addProject() {
        document.getElementById('projectModal').style.display = 'block';
    }

    closeProjectModal() {
        document.getElementById('projectModal').style.display = 'none';
        document.getElementById('projectForm').reset();
    }

    async addPortfolioProject(formData) {
        try {
            const newProject = {
                id: Date.now().toString(),
                title: formData.projectTitle,
                description: formData.projectDescription,
                technologies: formData.projectTechnologies.split(',').map(tech => tech.trim()),
                image: 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(formData.projectTitle),
                link: formData.projectLink || ''
            };

            this.portfolioProjects.push(newProject);
            this.renderPortfolioProjects();
            this.closeProjectModal();

            this.showSuccess('Project added to portfolio successfully!');

        } catch (error) {
            console.error('Error adding project:', error);
            this.showError('Failed to add project to portfolio');
        }
    }

    viewProject(projectId) {
        const project = this.portfolioProjects.find(p => p.id === projectId);
        if (project) {
            window.open(project.link || '#', '_blank');
        }
    }

    editProject(projectId) {
        const project = this.portfolioProjects.find(p => p.id === projectId);
        if (project) {
            // Populate form and open modal for editing
            document.getElementById('projectTitle').value = project.title;
            document.getElementById('projectDescription').value = project.description;
            document.getElementById('projectTechnologies').value = project.technologies.join(', ');
            document.getElementById('projectLink').value = project.link || '';
            
            // Store the project ID for updating
            document.getElementById('projectForm').dataset.editId = projectId;
            
            document.getElementById('projectModal').style.display = 'block';
            document.querySelector('#projectModal h3').textContent = 'Edit Project';
        }
    }

    deleteProject(projectId) {
        if (confirm('Are you sure you want to remove this project from your portfolio?')) {
            this.portfolioProjects = this.portfolioProjects.filter(p => p.id !== projectId);
            this.renderPortfolioProjects();
            this.showSuccess('Project removed from portfolio');
        }
    }

    changeAvatar() {
        alert('In a real application, this would open a file picker to upload a new profile picture.');
    }

    escapeHtml(unsafe) {
        return unsafe
            ?.replace(/&/g, "&amp;")
            ?.replace(/</g, "&lt;")
            ?.replace(/>/g, "&gt;")
            ?.replace(/"/g, "&quot;")
            ?.replace(/'/g, "&#039;") || '';
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }

    setupEventListeners() {
        // Form submissions
        const forms = ['personalForm', 'professionalForm', 'securityForm', 'preferencesForm', 'projectForm'];
        forms.forEach(formId => {
            const form = document.getElementById(formId);
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleFormSubmit(formId);
                });
            }
        });

        // Bio character count
        const bioTextarea = document.getElementById('bio');
        if (bioTextarea) {
            bioTextarea.addEventListener('input', (e) => {
                const charCount = e.target.value.length;
                document.getElementById('bioCharCount').textContent = charCount;
            });
        }

        // Password strength
        const newPassword = document.getElementById('newPassword');
        if (newPassword) {
            newPassword.addEventListener('input', (e) => {
                this.updatePasswordStrength(e.target.value);
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('projectModal');
            if (event.target === modal) {
                this.closeProjectModal();
            }
        });
    }

    handleFormSubmit(formId) {
        const formData = this.getFormData(formId);

        switch (formId) {
            case 'personalForm':
                this.savePersonalInfo(formData);
                break;
            case 'professionalForm':
                this.saveProfessionalInfo(formData);
                break;
            case 'securityForm':
                this.saveSecuritySettings(formData);
                break;
            case 'preferencesForm':
                this.savePreferences(formData);
                break;
            case 'projectForm':
                this.addPortfolioProject(formData);
                break;
        }
    }

    getFormData(formId) {
        const form = document.getElementById(formId);
        const formData = {};
        const inputs = form.querySelectorAll('input, select, textarea');

        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                formData[input.id] = input.checked;
            } else {
                formData[input.id] = input.value;
            }
        });

        return formData;
    }

    updatePasswordStrength(password) {
        const strengthBar = document.getElementById('passwordStrength');
        const strengthText = document.getElementById('passwordStrengthText');

        if (!strengthBar || !strengthText) return;

        let strength = 0;
        let text = 'Very Weak';
        let width = '20%';
        let color = '#ef4444';

        if (password.length >= 6) {
            strength += 1;
            text = 'Weak';
            width = '40%';
            color = '#f59e0b';
        }
        if (password.length >= 8) {
            strength += 1;
            text = 'Fair';
            width = '60%';
            color = '#eab308';
        }
        if (password.match(/[a-z]/) && password.match(/[A-Z]/)) {
            strength += 1;
            text = 'Good';
            width = '80%';
            color = '#84cc16';
        }
        if (password.match(/\d/) && password.match(/[^a-zA-Z\d]/)) {
            strength += 1;
            text = 'Strong';
            width = '100%';
            color = '#22c55e';
        }

        strengthBar.style.width = width;
        strengthBar.style.backgroundColor = color;
        strengthText.textContent = text;
        strengthText.style.color = color;
    }
}

// Initialize profile page
let profilePage;
document.addEventListener('DOMContentLoaded', function() {
    profilePage = new ProfilePage();
});