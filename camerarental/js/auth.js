// Authentication and Session Management
const API_URL = 'http://localhost:5000/api';
const AUTH_KEY = 'CameraRental_auth';
const TOKEN_KEY = 'CameraRental_token';

// Initialize auth system (No longer need to init 'users' in localstorage)
function initAuth() {
    // We can check token validity here if needed
}

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem(TOKEN_KEY) !== null;
}

// Get current user
function getCurrentUser() {
    const auth = localStorage.getItem(AUTH_KEY);
    if (!auth) return null;
    return JSON.parse(auth);
}

// Get Auth Header
function getAuthHeader() {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Generic API caller with auth
async function apiCall(endpoint, method = 'GET', body = null) {
    const headers = {
        'Content-Type': 'application/json',
        ...getAuthHeader()
    };

    const options = {
        method,
        headers
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }

        return { success: true, data };
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: error.message };
    }
}

// Login (handles both admin and user)
async function login(email, password) {
    const result = await apiCall('/login', 'POST', { email, password });

    if (result.success) {
        localStorage.setItem(TOKEN_KEY, result.data.token);
        localStorage.setItem(AUTH_KEY, JSON.stringify(result.data.user));
        return { success: true, role: result.data.user.role };
    }

    return result;
}

// Admin login (backwards compatibility for UI)
async function loginAdmin(username, password) {
    // In our backend, we use email. We can allow 'admin' as an alias for 'admin@gmail.com'
    const loginEmail = username === 'admin' ? 'admin@gmail.com' : username;
    return await login(loginEmail, password);
}

// User login (backwards compatibility for UI)
async function loginUser(email, password) {
    return await login(email, password);
}

// Register new user
async function registerUser(userData) {
    return await apiCall('/register', 'POST', userData);
}

// Logout
function logout() {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = '/login.html';
}

// Protect page (redirect if not logged in)
function protectPage(requiredRole = null) {
    const user = getCurrentUser();

    if (!user || !isLoggedIn()) {
        window.location.href = '/login.html';
        return false;
    }

    if (requiredRole && user.role !== requiredRole) {
        window.location.href = user.role === 'admin' ? '/admin/dashboard.html' : '/user/dashboard.html';
        return false;
    }

    return true;
}

// Initialize on load
initAuth();
