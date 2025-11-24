// Skills Page Functionality
class SkillsPage {
    constructor() {
        this.auth = developerAuth;
        this.skills = [];
        this.recommendedSkills = [];
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadSkills();
        await this.loadRecommendedSkills();
        this.setupEventListeners();
        this.updateOverview();
    }

    async loadSkills() {
        try {
            // Load skills from user profile or API
            const user = this.auth.getCurrentUser();
            this.skills = user.profile?.skills || [
                {
                    id: '1',
                    name: 'JavaScript',
                    category: 'frontend',
                    level: 'expert',
                    experience: 5,
                    isInDemand: true
                },
                {
                    id: '2',
                    name: 'React.js',
                    category: 'frontend',
                    level: 'expert',
                    experience: 4,
                    isInDemand: true
                },
                {
                    id: '3',
                    name: 'Node.js',
                    category: 'backend',
                    level: 'advanced',
                    experience: 4,
                    isInDemand: true
                },
                {
                    id: '4',
                    name: 'MongoDB',
                    category: 'database',
                    level: 'intermediate',
                    experience: 3,
                    isInDemand: true
                },
                {
                    id: '5',
                    name: 'Python',
                    category: 'backend',
                    level: 'intermediate',
                    experience: 2,
                    isInDemand: true
                }
            ];

            this.renderSkills();

        } catch (error) {
            console.error('Error loading skills:', error);
            this.showError('Failed to load skills');
        }
    }

    async loadRecommendedSkills() {
        try {
            // Mock recommended skills
            this.recommendedSkills = [
                {
                    name: 'TypeScript',
                    category: 'frontend',
                    demand: 'high',
                    match: 85,
                    description: 'Strongly typed programming language that builds on JavaScript'
                },
                {
                    name: 'AWS',
                    category: 'devops',
                    demand: 'very-high',
                    match: 75,
                    description: 'Cloud computing services for scalable applications'
                },
                {
                    name: 'Docker',
                    category: 'devops',
                    demand: 'high',
                    match: 70,
                    description: 'Containerization platform for application deployment'
                },
                {
                    name: 'GraphQL',
                    category: 'backend',
                    demand: 'medium',
                    match: 80,
                    description: 'Query language for APIs and runtime for executing those queries'
                },
                {
                    name: 'Next.js',
                    category: 'frontend',
                    demand: 'high',
                    match: 90,
                    description: 'React framework for production-grade applications'
                }
            ];

            this.renderRecommendedSkills();

        } catch (error) {
            console.error('Error loading recommended skills:', error);
        }
    }

    renderSkills() {
        const skillsCategories = document.querySelector('.skills-categories');
        if (!skillsCategories) return;

        // Group skills by category
        const skillsByCategory = this.groupSkillsByCategory();

        skillsCategories.innerHTML = Object.keys(skillsByCategory).map(category => `
            <div class="skill-category">
                <h4>${this.formatCategory(category)}</h4>
                <div class="skills-list">
                    ${skillsByCategory[category].map(skill => `
                        <div class="skill-item">
                            <div class="skill-info">
                                <span class="skill-name">${this.escapeHtml(skill.name)}</span>
                                <div class="skill-meta">
                                    <span class="skill-level level-${skill.level}">${this.formatLevel(skill.level)}</span>
                                    <span class="skill-experience">${skill.experience || 0} years</span>
                                    ${skill.isInDemand ? '<span class="demand-badge">In Demand</span>' : ''}
                                </div>
                            </div>
                            <div class="skill-actions">
                                <button class="btn-action" onclick="skillsPage.editSkill('${skill.id}')">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-action" onclick="skillsPage.removeSkill('${skill.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderRecommendedSkills() {
        const recommendedContainer = document.getElementById('recommendedSkills');
        if (!recommendedContainer) return;

        recommendedContainer.innerHTML = this.recommendedSkills.map(skill => `
            <div class="recommended-skill">
                <div class="skill-header">
                    <h5>${this.escapeHtml(skill.name)}</h5>
                    <span class="demand-level demand-${skill.demand}">
                        ${this.formatDemand(skill.demand)} Demand
                    </span>
                </div>
                <p class="skill-description">${this.escapeHtml(skill.description)}</p>
                <div class="skill-stats">
                    <div class="stat">
                        <span class="stat-label">Match Score</span>
                        <span class="stat-value">${skill.match}%</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Category</span>
                        <span class="stat-value">${this.formatCategory(skill.category)}</span>
                    </div>
                </div>
                <button class="btn-primary small" onclick="skillsPage.addRecommendedSkill('${skill.name}')">
                    <i class="fas fa-plus"></i>
                    Add to Skills
                </button>
            </div>
        `).join('');
    }

    groupSkillsByCategory() {
        return this.skills.reduce((acc, skill) => {
            if (!acc[skill.category]) {
                acc[skill.category] = [];
            }
            acc[skill.category].push(skill);
            return acc;
        }, {});
    }

    async addSkill() {
        const name = document.getElementById('skillName').value.trim();
        const category = document.getElementById('skillCategory').value;
        const level = document.getElementById('skillLevel').value;

        if (!name || !category) {
            this.showError('Please fill in all required fields');
            return;
        }

        try {
            const newSkill = {
                id: Date.now().toString(),
                name: name,
                category: category,
                level: level,
                experience: 0,
                isInDemand: this.checkIfInDemand(name)
            };

            this.skills.push(newSkill);
            this.renderSkills();
            this.updateOverview();

            // Clear form
            document.getElementById('skillName').value = '';
            document.getElementById('skillCategory').value = '';
            document.getElementById('skillLevel').value = 'beginner';

            this.showSuccess('Skill added successfully!');

            // Update profile
            await this.updateProfileSkills();

        } catch (error) {
            console.error('Error adding skill:', error);
            this.showError('Failed to add skill');
        }
    }

    addRecommendedSkill(skillName) {
        const recommendedSkill = this.recommendedSkills.find(s => s.name === skillName);
        if (!recommendedSkill) return;

        document.getElementById('skillName').value = skillName;
        document.getElementById('skillCategory').value = recommendedSkill.category;
        document.getElementById('skillLevel').value = 'intermediate';

        this.showSuccess(`Added ${skillName} to the form. Please adjust the level and click "Add Skill".`);
    }

    editSkill(skillId) {
        const skill = this.skills.find(s => s.id === skillId);
        if (!skill) return;

        document.getElementById('editSkillId').value = skill.id;
        document.getElementById('editSkillName').value = skill.name;
        document.getElementById('editSkillCategory').value = skill.category;
        document.getElementById('editSkillLevel').value = skill.level;
        document.getElementById('editSkillExperience').value = skill.experience || 0;

        document.getElementById('editSkillModal').style.display = 'block';
    }

    async updateSkill() {
        const skillId = document.getElementById('editSkillId').value;
        const name = document.getElementById('editSkillName').value.trim();
        const category = document.getElementById('editSkillCategory').value;
        const level = document.getElementById('editSkillLevel').value;
        const experience = parseFloat(document.getElementById('editSkillExperience').value) || 0;

        if (!name || !category) {
            this.showError('Please fill in all required fields');
            return;
        }

        try {
            const skillIndex = this.skills.findIndex(s => s.id === skillId);
            if (skillIndex !== -1) {
                this.skills[skillIndex] = {
                    ...this.skills[skillIndex],
                    name,
                    category,
                    level,
                    experience
                };

                this.renderSkills();
                this.updateOverview();
                this.closeEditModal();

                await this.updateProfileSkills();
                this.showSuccess('Skill updated successfully!');
            }

        } catch (error) {
            console.error('Error updating skill:', error);
            this.showError('Failed to update skill');
        }
    }

    async removeSkill(skillId) {
        if (!confirm('Are you sure you want to remove this skill?')) {
            return;
        }

        try {
            this.skills = this.skills.filter(s => s.id !== skillId);
            this.renderSkills();
            this.updateOverview();

            await this.updateProfileSkills();
            this.showSuccess('Skill removed successfully!');

        } catch (error) {
            console.error('Error removing skill:', error);
            this.showError('Failed to remove skill');
        }
    }

    closeEditModal() {
        document.getElementById('editSkillModal').style.display = 'none';
        document.getElementById('editSkillForm').reset();
    }

    async updateProfileSkills() {
        try {
            await this.auth.updateProfile({
                skills: this.skills
            });
        } catch (error) {
            console.error('Error updating profile skills:', error);
        }
    }

    updateOverview() {
        const totalSkills = this.skills.length;
        const expertSkills = this.skills.filter(s => s.level === 'expert').length;
        const inDemandSkills = this.skills.filter(s => s.isInDemand).length;
        const skillScore = Math.min(100, Math.round((totalSkills * 10) + (expertSkills * 15)));

        this.updateElement('totalSkills', totalSkills);
        this.updateElement('expertSkills', expertSkills);
        this.updateElement('inDemandSkills', inDemandSkills);
        this.updateElement('skillScore', `${skillScore}%`);
    }

    checkIfInDemand(skillName) {
        const inDemandSkills = [
            'react', 'node', 'python', 'javascript', 'typescript', 
            'aws', 'docker', 'mongodb', 'mysql', 'postgresql',
            'react native', 'flutter', 'vue', 'angular', 'next.js'
        ];
        return inDemandSkills.some(demandSkill => 
            skillName.toLowerCase().includes(demandSkill.toLowerCase())
        );
    }

    formatCategory(category) {
        const categoryMap = {
            'frontend': 'Frontend Development',
            'backend': 'Backend Development',
            'database': 'Database',
            'mobile': 'Mobile Development',
            'devops': 'DevOps',
            'design': 'UI/UX Design',
            'other': 'Other Skills'
        };
        return categoryMap[category] || category;
    }

    formatLevel(level) {
        const levelMap = {
            'beginner': 'Beginner',
            'intermediate': 'Intermediate',
            'advanced': 'Advanced',
            'expert': 'Expert'
        };
        return levelMap[level] || level;
    }

    formatDemand(demand) {
        const demandMap = {
            'low': 'Low',
            'medium': 'Medium',
            'high': 'High',
            'very-high': 'Very High'
        };
        return demandMap[demand] || demand;
    }

    updateElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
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
        // Edit skill form submission
        const editForm = document.getElementById('editSkillForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateSkill();
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('editSkillModal');
            if (event.target === modal) {
                this.closeEditModal();
            }
        });
    }
}

// Initialize skills page
let skillsPage;
document.addEventListener('DOMContentLoaded', function() {
    skillsPage = new SkillsPage();
});