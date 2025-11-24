// Users management functionality
class UsersManagement {
    constructor() {
        this.users = [];
        this.filteredUsers = [];
        this.currentPage = 1;
        this.pageSize = 10;
        this.init();
    }

    async init() {
        await this.loadUsers();
        this.setupEventListeners();
        this.setupPagination();
    }

    async loadUsers() {
        try {
            this.users = await makeAuthenticatedRequest('/users');
            this.filteredUsers = [...this.users];
            this.renderUsers();
            this.toggleEmptyState();
            this.updatePagination();

        } catch (error) {
            console.error('Error loading users:', error);
            showError('Failed to load users');
        }
    }

    renderUsers() {
        const table = document.getElementById('usersTable');
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        const usersToShow = this.filteredUsers.slice(startIndex, endIndex);

        table.innerHTML = '';

        if (usersToShow.length === 0) {
            this.toggleEmptyState();
            return;
        }

        usersToShow.forEach(user => {
            const row = this.createUserRow(user);
            table.appendChild(row);
        });
    }

    createUserRow(user) {
        const row = document.createElement('tr');
        
        const typeBadge = this.getUserTypeBadge(user.userType);
        const statusBadge = this.getStatusBadge(user.status || 'active');
        
        row.innerHTML = `
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${typeBadge}</td>
            <td>${statusBadge}</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>${user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</td>
            <td>
                <button class="btn-edit btn-sm" onclick="usersManagement.openEditModal('${user._id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete btn-sm" onclick="usersManagement.deleteUser('${user._id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        
        return row;
    }

    getUserTypeBadge(userType) {
        const badges = {
            'admin': '<span class="badge badge-danger">Admin</span>',
            'client': '<span class="badge badge-info">Client</span>',
            'developer': '<span class="badge badge-success">Developer</span>'
        };
        return badges[userType] || '<span class="badge badge-warning">Unknown</span>';
    }

    getStatusBadge(status) {
        const badges = {
            'active': '<span class="badge badge-success">Active</span>',
            'inactive': '<span class="badge badge-warning">Inactive</span>',
            'suspended': '<span class="badge badge-danger">Suspended</span>'
        };
        return badges[status] || '<span class="badge badge-warning">Unknown</span>';
    }

    filterUsers() {
        const typeFilter = document.getElementById('userTypeFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        const searchTerm = document.getElementById('userSearch').value.toLowerCase();

        this.filteredUsers = this.users.filter(user => {
            const matchesType = typeFilter === 'all' || user.userType === typeFilter;
            const matchesStatus = statusFilter === 'all' || (user.status || 'active') === statusFilter;
            const matchesSearch = user.name.toLowerCase().includes(searchTerm) ||
                               user.email.toLowerCase().includes(searchTerm);
            return matchesType && matchesStatus && matchesSearch;
        });

        this.currentPage = 1;
        this.renderUsers();
        this.toggleEmptyState();
        this.updatePagination();
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('emptyUsers');
        const table = document.querySelector('.table-container');
        const pagination = document.getElementById('pagination');
        
        if (this.filteredUsers.length === 0) {
            emptyState.style.display = 'block';
            table.style.display = 'none';
            pagination.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            table.style.display = 'block';
            pagination.style.display = 'flex';
        }
    }

    async openEditModal(userId) {
        try {
            const user = this.users.find(u => u._id === userId);
            if (!user) return;

            document.getElementById('editUserId').value = user._id;
            document.getElementById('editUserName').value = user.name;
            document.getElementById('editUserEmail').value = user.email;
            document.getElementById('editUserType').value = user.userType;
            document.getElementById('editUserStatus').value = user.status || 'active';

            document.getElementById('editUserModal').style.display = 'block';

        } catch (error) {
            console.error('Error opening edit modal:', error);
            showError('Failed to load user data');
        }
    }

    closeEditUserModal() {
        document.getElementById('editUserModal').style.display = 'none';
        document.getElementById('editUserForm').reset();
    }

    async deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }

        try {
            await makeAuthenticatedRequest(`/users/${userId}`, {
                method: 'DELETE'
            });

            await this.loadUsers();
            showSuccess('User deleted successfully');

        } catch (error) {
            console.error('Error deleting user:', error);
            showError('Failed to delete user');
        }
    }

    setupPagination() {
        document.getElementById('prevPage').addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.renderUsers();
                this.updatePagination();
            }
        });

        document.getElementById('nextPage').addEventListener('click', () => {
            const totalPages = Math.ceil(this.filteredUsers.length / this.pageSize);
            if (this.currentPage < totalPages) {
                this.currentPage++;
                this.renderUsers();
                this.updatePagination();
            }
        });
    }

    updatePagination() {
        const totalPages = Math.ceil(this.filteredUsers.length / this.pageSize);
        document.getElementById('pageInfo').textContent = `Page ${this.currentPage} of ${totalPages}`;
        
        document.getElementById('prevPage').disabled = this.currentPage === 1;
        document.getElementById('nextPage').disabled = this.currentPage === totalPages;
    }

    setupEventListeners() {
        // Edit user form submission
        document.getElementById('editUserForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updateUser();
        });

        // Add user form submission
        document.getElementById('addUserForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.createUser();
        });
    }

    async createUser() {
        const formData = {
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            password: document.getElementById('userPassword').value,
            userType: document.getElementById('userType').value,
            status: document.getElementById('userStatus').value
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
                await this.loadUsers();
            } else {
                const error = await response.json();
                showError(error.message || 'Error creating user');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Error creating user');
        }
    }

    async updateUser() {
        const userId = document.getElementById('editUserId').value;
        const formData = {
            name: document.getElementById('editUserName').value,
            email: document.getElementById('editUserEmail').value,
            userType: document.getElementById('editUserType').value,
            status: document.getElementById('editUserStatus').value
        };

        try {
            await makeAuthenticatedRequest(`/users/${userId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });

            showSuccess('User updated successfully!');
            this.closeEditUserModal();
            await this.loadUsers();

        } catch (error) {
            console.error('Error updating user:', error);
            showError('Failed to update user');
        }
    }
}

// Global functions for modal handling
function openAddUserModal() {
    document.getElementById('addUserModal').style.display = 'block';
}

function closeAddUserModal() {
    document.getElementById('addUserModal').style.display = 'none';
    document.getElementById('addUserForm').reset();
}

function closeEditUserModal() {
    usersManagement.closeEditUserModal();
}

function filterUsers() {
    usersManagement.filterUsers();
}

// Initialize users management
let usersManagement;

document.addEventListener('DOMContentLoaded', function() {
    usersManagement = new UsersManagement();
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        const addModal = document.getElementById('addUserModal');
        const editModal = document.getElementById('editUserModal');
        
        if (event.target === addModal) {
            closeAddUserModal();
        }
        if (event.target === editModal) {
            closeEditUserModal();
        }
    });
});