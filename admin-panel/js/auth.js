// Authentication check
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAuth();
});

function checkAdminAuth() {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    console.log('Admin Auth check - Token:', !!token, 'UserType:', userType);
    
    if (!token || userType !== 'admin') {
        console.log('❌ Not authenticated as admin, redirecting...');
        window.location.href = '/';
        return;
    }
    
    // Set admin name
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const adminNameElement = document.getElementById('adminName');
    if (adminNameElement) {
        adminNameElement.textContent = user.name || 'Admin User';
    }
    console.log('✅ Authenticated as admin:', user.name);
}

// Logout functionality
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('userType');
            localStorage.removeItem('user');
            window.location.href = '/';
        });
    }
});

// API helper function
async function makeAuthenticatedRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`http://localhost:3000/api${endpoint}`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showError(message) {
    alert('Error: ' + message);
}

function showSuccess(message) {
    alert('Success: ' + message);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}