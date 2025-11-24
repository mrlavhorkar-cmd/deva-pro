// Authentication check for client panel
document.addEventListener('DOMContentLoaded', function() {
    checkClientAuth();
});

function checkClientAuth() {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    console.log('Client Auth check - Token:', !!token, 'UserType:', userType);
    
    if (!token || userType !== 'client') {
        console.log('❌ Not authenticated as client, redirecting...');
        window.location.href = '/';
        return;
    }
    
    // Set client name on all pages
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const clientNameElements = document.querySelectorAll('#clientName, #welcomeName');
    clientNameElements.forEach(element => {
        if (element) element.textContent = user.name || 'Client User';
    });
    
    console.log('✅ Authenticated as client:', user.name);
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