// Developers page functionality
class DevelopersPage {
    constructor() {
        this.developers = [];
        this.filteredDevelopers = [];
        this.currentPage = 1;
        this.pageSize = 8;
        this.init();
    }

    async init() {
        await this.loadDevelopers();
        this.setupEventListeners();
    }

    async loadDevelopers() {
        try {
            this.developers = await makeAuthenticatedRequest('/developers');
            this.filteredDevelopers = [...this.developers];
            this.renderDevelopers();
            this.toggleLoadMore();

        } catch (error) {
            console.error('Error loading developers:', error);
            this.showError('Failed to load developers');
        }
    }

    renderDevelopers() {
        const container = document.getElementById('developersContainer');
        const visibleDevelopers = this.filteredDevelopers.slice(0, this.currentPage * this.pageSize);

        container.innerHTML = visibleDevelopers.map(developer => 
            this.createDeveloperCard(developer)
        ).join('');

        this.toggleLoadMore();
    }

    createDeveloperCard(developer) {
        const skills = developer.profile?.skills?.slice(0, 4) || ['Full Stack'];
        const experience = developer.profile?.experience || 'Not specified';
        const hourlyRate = developer.profile?.hourlyRate || 50;

        return `
            <div class="developer-card" onclick="developersPage.viewDeveloper('${developer._id}')">
                <div class="developer-avatar">
                    <i class="fas fa-laptop-code"></i>
                </div>
                <div class="developer-name">${this.escapeHtml(developer.name)}</div>
                <div class="developer-title">${this.escapeHtml(experience)}</div>
                <div class="developer-skills">
                    ${skills.map(skill => `<span class="skill-tag">${this.escapeHtml(skill)}</span>`).join('')}
                </div>
                <div class="developer-meta">
                    <span>$${hourlyRate}/hr</span>
                    <span>⭐ 4.8</span>
                </div>
                <div class="developer-actions">
                    <button class="btn-primary" onclick="event.stopPropagation(); developersPage.hireDeveloper('${developer._id}')">
                        <i class="fas fa-briefcase"></i>
                        Hire
                    </button>
                    <button class="btn-secondary" onclick="event.stopPropagation(); developersPage.viewDeveloperProfile('${developer._id}')">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </div>
            </div>
        `;
    }

    filterDevelopers() {
        const searchTerm = document.getElementById('developerSearch').value.toLowerCase();
        const skillsFilter = Array.from(document.getElementById('skillsFilter').selectedOptions).map(opt => opt.value);
        const experienceFilter = document.getElementById('experienceFilter').value;
        const rateFilter = document.getElementById('rateFilter').value;

        this.filteredDevelopers = this.developers.filter(developer => {
            // Search filter
            const matchesSearch = developer.name.toLowerCase().includes(searchTerm) ||
                               developer.profile?.skills?.some(skill => skill.toLowerCase().includes(searchTerm));

            // Skills filter
            const matchesSkills = skillsFilter.length === 0 || 
                                skillsFilter.some(skill => developer.profile?.skills?.includes(skill));

            // Experience filter
            let matchesExperience = true;
            if (experienceFilter) {
                const devExperience = this.parseExperience(developer.profile?.experience);
                matchesExperience = this.matchesExperienceRange(devExperience, experienceFilter);
            }

            // Rate filter
            let matchesRate = true;
            if (rateFilter) {
                const hourlyRate = developer.profile?.hourlyRate || 50;
                matchesRate = this.matchesRateRange(hourlyRate, rateFilter);
            }

            return matchesSearch && matchesSkills && matchesExperience && matchesRate;
        });

        this.currentPage = 1;
        this.renderDevelopers();
    }

    parseExperience(experience) {
        if (!experience) return 0;
        // Simple parsing - you might want to improve this
        const yearsMatch = experience.match(/(\d+)\s*years?/i);
        return yearsMatch ? parseInt(yearsMatch[1]) : 0;
    }

    matchesExperienceRange(experience, range) {
        switch (range) {
            case '0-2': return experience >= 0 && experience <= 2;
            case '2-5': return experience > 2 && experience <= 5;
            case '5+': return experience > 5;
            default: return true;
        }
    }

    matchesRateRange(rate, range) {
        switch (range) {
            case '0-25': return rate >= 0 && rate <= 25;
            case '25-50': return rate > 25 && rate <= 50;
            case '50-100': return rate > 50 && rate <= 100;
            case '100+': return rate > 100;
            default: return true;
        }
    }

    toggleLoadMore() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            const hasMore = this.filteredDevelopers.length > this.currentPage * this.pageSize;
            loadMoreBtn.style.display = hasMore ? 'block' : 'none';
        }
    }

    loadMoreDevelopers() {
        this.currentPage++;
        this.renderDevelopers();
    }

    async viewDeveloperProfile(developerId) {
        try {
            const developer = this.developers.find(dev => dev._id === developerId);
            if (developer) {
                this.openDeveloperModal(developer);
            }
        } catch (error) {
            console.error('Error viewing developer:', error);
            this.showError('Failed to load developer details');
        }
    }

    openDeveloperModal(developer) {
        const modalContent = document.getElementById('developerModalContent');
        const skills = developer.profile?.skills || [];
        const bio = developer.profile?.bio || 'No bio available';
        const experience = developer.profile?.experience || 'Not specified';
        const hourlyRate = developer.profile?.hourlyRate || 50;

        modalContent.innerHTML = `
            <div class="developer-profile">
                <div class="profile-header">
                    <div class="developer-avatar large">
                        <i class="fas fa-laptop-code"></i>
                    </div>
                    <div class="profile-info">
                        <h3>${this.escapeHtml(developer.name)}</h3>
                        <p class="developer-title">${this.escapeHtml(experience)}</p>
                        <p class="developer-rate">$${hourlyRate}/hour</p>
                        <div class="rating">
                            ⭐⭐⭐⭐⭐ <span>4.8 (24 reviews)</span>
                        </div>
                    </div>
                </div>

                <div class="profile-section">
                    <h4>About</h4>
                    <p>${this.escapeHtml(bio)}</p>
                </div>

                <div class="profile-section">
                    <h4>Skills & Technologies</h4>
                    <div class="skills-grid">
                        ${skills.map(skill => `<span class="skill-tag large">${this.escapeHtml(skill)}</span>`).join('')}
                    </div>
                </div>

                <div class="profile-section">
                    <h4>Work History</h4>
                    <div class="work-history">
                        <div class="work-item">
                            <strong>Senior Developer</strong> at Tech Corp (3 years)
                        </div>
                        <div class="work-item">
                            <strong>Full Stack Developer</strong> at Startup Inc (2 years)
                        </div>
                    </div>
                </div>

                <div class="profile-actions">
                    <button class="btn-primary" onclick="developersPage.hireDeveloper('${developer._id}')">
                        <i class="fas fa-briefcase"></i>
                        Hire Developer
                    </button>
                    <button class="btn-secondary" onclick="developersPage.sendMessage('${developer._id}')">
                        <i class="fas fa-envelope"></i>
                        Send Message
                    </button>
                </div>
            </div>
        `;

        document.getElementById('developerModal').style.display = 'block';
    }

    closeDeveloperModal() {
        document.getElementById('developerModal').style.display = 'none';
    }

    async hireDeveloper(developerId) {
        // In a real application, this would open a project selection modal
        // or redirect to create project page with developer pre-selected
        const developer = this.developers.find(dev => dev._id === developerId);
        if (developer) {
            if (confirm(`Would you like to hire ${developer.name} for your next project?`)) {
                window.location.href = `create-project.html?developer=${developerId}`;
            }
        }
    }

    sendMessage(developerId) {
        // Implement messaging functionality
        alert('Messaging feature coming soon!');
    }

    clearFilters() {
        document.getElementById('developerSearch').value = '';
        document.getElementById('skillsFilter').selectedIndex = -1;
        document.getElementById('experienceFilter').value = '';
        document.getElementById('rateFilter').value = '';
        this.filterDevelopers();
    }

    setupEventListeners() {
        // Search input
        document.getElementById('developerSearch').addEventListener('input', () => {
            this.filterDevelopers();
        });

        // Filter changes
        document.getElementById('skillsFilter').addEventListener('change', () => {
            this.filterDevelopers();
        });

        document.getElementById('experienceFilter').addEventListener('change', () => {
            this.filterDevelopers();
        });

        document.getElementById('rateFilter').addEventListener('change', () => {
            this.filterDevelopers();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('developerModal');
            if (event.target === modal) {
                this.closeDeveloperModal();
            }
        });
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
}

// Global functions for HTML onclick handlers
function clearFilters() {
    developersPage.clearFilters();
}

function loadMoreDevelopers() {
    developersPage.loadMoreDevelopers();
}

function closeDeveloperModal() {
    developersPage.closeDeveloperModal();
}

// Initialize developers page
let developersPage;
document.addEventListener('DOMContentLoaded', function() {
    developersPage = new DevelopersPage();
});