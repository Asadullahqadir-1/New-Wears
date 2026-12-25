// User Authentication
class Auth {
    constructor() {
        this.isAuthenticated = false;
        this.user = null;
        this.checkAuth();
    }

    async login(email, password) {
        try {
            // In a real application, this would be an API call
            if (email && password) {
                this.user = {
                    email,
                    name: email.split('@')[0],
                    token: 'dummy-token-' + Math.random().toString(36).substr(2)
                };
                this.isAuthenticated = true;
                localStorage.setItem('user', JSON.stringify(this.user));
                this.updateUI();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login error:', error);
            return false;
        }
    }

    logout() {
        this.user = null;
        this.isAuthenticated = false;
        localStorage.removeItem('user');
        this.updateUI();
    }

    checkAuth() {
        const user = localStorage.getItem('user');
        if (user) {
            try {
                this.user = JSON.parse(user);
                this.isAuthenticated = true;
                this.updateUI();
            } catch {
                localStorage.removeItem('user'); // damaged data must not break the page
            }
        }
    }

    updateUI() {
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.querySelector('.user-menu');

        if (this.isAuthenticated) {
            authButtons.style.display = 'none';
            userMenu.style.display = 'flex';
            document.querySelector('.user-name').textContent = this.user.name;
        } else {
            authButtons.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    }
}

// Initialize auth
const auth = new Auth();

// This shop has no server: any email and password work, and nothing is sent anywhere
function finishLogin(form, message) {
    form.reset();
    form.closest('.modal').classList.remove('active');
    cart.showNotification(message);
}

// Login form handling
const loginForm = document.querySelector('.login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.querySelector('input[type="email"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        const success = await auth.login(email, password);
        if (success) {
            finishLogin(loginForm, `Welcome, ${auth.user.name}!`);
        } else {
            alert('Invalid credentials');
        }
    });
}

// Register form handling
const registerForm = document.querySelector('.register-form');
if (registerForm) {
    const password = registerForm.querySelector('#reg-password');
    const confirmation = registerForm.querySelector('#reg-confirm-password');
    const checkMatch = () => confirmation.setCustomValidity(
        password.value === confirmation.value ? '' : 'The passwords do not match.'
    );
    password.addEventListener('input', checkMatch);
    confirmation.addEventListener('input', checkMatch);

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (await auth.login(registerForm.querySelector('#reg-email').value, password.value)) {
            finishLogin(registerForm, 'Account created for this demo.');
        }
    });
}

// The links under each form switch between Login and Register
document.querySelectorAll('.modal a[href="#login"], .modal a[href="#register"]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        link.closest('.modal').classList.remove('active');
        document.getElementById(link.hash.slice(1) + '-modal').classList.add('active');
    });
});

// Logout handling
const logoutButton = document.querySelector('.logout-btn');
if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        auth.logout();
    });
}