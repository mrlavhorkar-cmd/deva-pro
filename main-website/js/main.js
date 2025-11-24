let currentLoginType = '';
let isLoginMode = true;

// Test backend connection on page load
document.addEventListener('DOMContentLoaded', function() {
    testBackendConnection();
});

async function testBackendConnection() {
    try {
        const response = await fetch('http://localhost:3000/api/test');
        const data = await response.json();
        console.log('✅ Backend connection:', data);
    } catch (error) {
        console.log('❌ Backend connection failed:', error);
        // Show user-friendly message
        showConnectionError();
    }
}

function showConnectionError() {
    // You can add a notification banner here
    console.log('Please make sure the backend server is running on port 3000');
}

function openLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    resetLoginForm();
}

function selectLoginType(type) {
    currentLoginType = type;
    
    // Update UI
    document.querySelectorAll('.login-card').forEach(card => {
        card.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    // Show login form
    document.getElementById('loginForm').classList.add('active');
    
    // Update form title
    updateFormTitle();
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    updateFormTitle();
}

function updateFormTitle() {
    const formTitle = document.querySelector('.login-container h2');
    const submitBtn = document.querySelector('.btn-login');
    const authToggle = document.getElementById('toggleAuth');
    
    if (isLoginMode) {
        formTitle.textContent = currentLoginType ? 
            `Login as ${currentLoginType.charAt(0).toUpperCase() + currentLoginType.slice(1)}` : 
            'Login to Your Account';
        submitBtn.textContent = 'Login';
        authToggle.textContent = "Don't have an account? Sign up";
    } else {
        formTitle.textContent = currentLoginType ? 
            `Register as ${currentLoginType.charAt(0).toUpperCase() + currentLoginType.slice(1)}` : 
            'Create New Account';
        submitBtn.textContent = 'Register';
        authToggle.textContent = 'Already have an account? Login';
    }
}

function resetLoginForm() {
    currentLoginType = '';
    isLoginMode = true;
    document.querySelectorAll('.login-card').forEach(card => {
        card.classList.remove('active');
    });
    document.getElementById('loginForm').classList.remove('active');
    document.getElementById('authForm').reset();
    updateFormTitle();
}

// Handle form submission
document.getElementById('authForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!currentLoginType) {
        alert('Please select a login type (Client, Developer, or Admin)');
        return;
    }
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
        const url = `http://localhost:3000${endpoint}`;
        
        console.log('Making request to:', url);
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password,
                userType: currentLoginType,
                ...(isLoginMode ? {} : { name: email.split('@')[0] })
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('✅ Authentication successful:', data);
            
            localStorage.setItem('token', data.token);
            localStorage.setItem('userType', currentLoginType);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirect based on user type
            redirectToPanel(currentLoginType);
            
        } else {
            console.log('❌ Authentication failed:', data);
            alert(data.message || 'Authentication failed. Please try again.');
        }
    } catch (error) {
        console.error('❌ Network error:', error);
        alert('Cannot connect to server. Please make sure the backend is running on port 3000.');
    }
});

function redirectToPanel(userType) {
    switch(userType) {
        case 'admin':
            window.location.href = '/admin-panel';
            break;
        case 'client':
            window.location.href = '/client-panel';
            break;
        case 'developer':
            window.location.href = '/developer-panel';
            break;
        default:
            alert('Unknown user type');
    }
}

// Setup demo data (for testing)
async function setupDemoData() {
    try {
        const response = await fetch('http://localhost:3000/api/demo/setup', {
            method: 'POST'
        });
        const data = await response.json();
        console.log('Demo setup:', data);
        alert('Demo accounts created! You can now login with:\n\nAdmin: admin@demo.com / admin123\nClient: client@demo.com / client123\nDeveloper: developer@demo.com / dev123');
    } catch (error) {
        console.error('Demo setup failed:', error);
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('loginModal');
    if (event.target === modal) {
        closeLoginModal();
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});