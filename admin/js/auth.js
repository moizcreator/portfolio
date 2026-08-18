const auth = firebase.auth();

// Check authentication state
auth.onAuthStateChanged(user => {
    const isLoginPage = window.location.pathname.includes('login.html');
    
    if (user) {
        // User is logged in
        if (isLoginPage) {
            window.location.href = 'index.html'; // Redirect to dashboard
        }
        
        // Update user email in dashboard if element exists
        const emailEl = document.getElementById('userEmail');
        if (emailEl) {
            emailEl.textContent = user.email;
        }
    } else {
        // No user is logged in
        if (!isLoginPage) {
            window.location.href = 'login.html'; // Redirect to login
        }
    }
});

// Handle Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('error-message');
        
        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                window.location.href = 'index.html';
            })
            .catch(error => {
                errorMsg.textContent = error.message;
            });
    });
}

// Handle Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        auth.signOut();
    });
}
