// d:\expense-splitter\Frontend\script.js
/**
 * Smart Expense Splitter - Frontend Logic
 */

const API_BASE = "http://localhost:3000/api";

// --- State Management ---
const state = {
    token: localStorage.getItem("token") || null,
    user: null, // Basic user info if needed
    authMode: 'login', // 'login' or 'register'
    groups: [],
    currentGroupId: null,
    expenses: []
};

// --- DOM Elements ---
const els = {
    app: document.getElementById('app'),
    loader: document.getElementById('loader'),
    topNav: document.getElementById('topNav'),
    bottomNav: document.getElementById('bottomNav'),
    views: {
        auth: document.getElementById('authView'),
        dashboard: document.getElementById('dashboardView'),
        groupDetails: document.getElementById('groupDetailsView')
    },
    auth: {
        title: document.getElementById('authTitle'),
        subtitle: document.getElementById('authSubtitle'),
        nameGroup: document.getElementById('nameGroup'),
        nameInput: document.getElementById('authName'),
        emailInput: document.getElementById('authEmail'),
        passwordInput: document.getElementById('authPassword'),
        submitBtn: document.getElementById('authSubmitBtn'),
        toggleText: document.getElementById('authToggleText'),
        toggleBtn: document.getElementById('authToggleBtn')
    },
    dashboard: {
        grid: document.getElementById('groupsGrid'),
        emptyState: document.getElementById('noGroupsState')
    },
    group: {
        name: document.getElementById('groupDetailName'),
        expensesList: document.getElementById('expensesList'),
        expensesEmpty: document.getElementById('noExpensesState'),
        settlementsList: document.getElementById('settlementsList'),
        settlementsEmpty: document.getElementById('noSettlementsState')
    },
    toastContainer: document.getElementById('toastContainer')
};

// --- Initialization ---
function init() {
    if (state.token) {
        app.showDashboard();
    } else {
        app.showView('auth');
    }
}

// --- Utils ---
function showLoader() { els.loader.classList.remove('hidden'); }
function hideLoader() { els.loader.classList.add('hidden'); }

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}

function formatDate(dateString) {
    const d = new Date(dateString);
    if (isNaN(d)) return dateString;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    // SVG icons for success or error
    const icon = type === 'success' 
        ? `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`
        : `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>`;
    
    toast.innerHTML = `${icon} <span>${message}</span>`;
    els.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- API Wrapper ---
async function apiCall(endpoint, method = 'GET', body = null) {
    showLoader();
    try {
        const headers = { 'Content-Type': 'application/json' };
        if (state.token) {
            headers['Authorization'] = `Bearer ${state.token}`;
        }

        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);

        const response = await fetch(`${API_BASE}${endpoint}`, config);
        const data = await response.json();

        // Handle generic Unauthorized (Invalid Token)
        if (response.status === 401 || response.status === 403) {
            app.logout();
            throw new Error("Session expired. Please login again.");
        }

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Something went wrong');
        }

        if (data.success === false) {
             throw new Error(data.message || 'Operation failed');
        }

        return data.data !== undefined ? data.data : data;

    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        hideLoader();
    }
}

// --- App Controllers ---
const app = {
    // UI Navigation
    showView(viewName) {
        // Hide all views
        Object.values(els.views).forEach(v => v.classList.add('hidden'));
        // Show specific view
        els.views[viewName].classList.remove('hidden');
        
        // Handle Navbars
        if (viewName === 'auth') {
            els.topNav.classList.add('hidden');
            els.bottomNav.classList.add('hidden');
        } else {
            els.topNav.classList.remove('hidden');
            els.bottomNav.classList.remove('hidden');
        }
    },

    openModal(modalId) { document.getElementById(modalId).classList.remove('hidden'); },
    closeModal(modalId) { document.getElementById(modalId).classList.add('hidden'); },

    // Auth Module
    toggleAuthMode() {
        state.authMode = state.authMode === 'login' ? 'register' : 'login';
        
        if (state.authMode === 'register') {
            els.auth.title.textContent = 'Create an Account';
            els.auth.subtitle.textContent = 'Sign up to start splitting expenses.';
            els.auth.nameGroup.classList.remove('hidden');
            els.auth.nameInput.setAttribute('required', 'true');
            els.auth.submitBtn.textContent = 'Register';
            els.auth.toggleText.textContent = 'Already have an account?';
            els.auth.toggleBtn.textContent = 'Login';
        } else {
            els.auth.title.textContent = 'Welcome Back';
            els.auth.subtitle.textContent = 'Enter your details to login.';
            els.auth.nameGroup.classList.add('hidden');
            els.auth.nameInput.removeAttribute('required');
            els.auth.submitBtn.textContent = 'Login';
            els.auth.toggleText.textContent = "Don't have an account?";
            els.auth.toggleBtn.textContent = 'Register';
        }
    },

    async handleAuth(e) {
        e.preventDefault();
        const email = els.auth.emailInput.value;
        const password = els.auth.passwordInput.value;
        const name = els.auth.nameInput.value;

        try {
            if (state.authMode === 'register') {
                await apiCall('/auth/register', 'POST', { name, email, password });
                showToast("Registration successful! Please login.");
                app.toggleAuthMode();
                els.auth.passwordInput.value = '';
            } else {
                const data = await apiCall('/auth/login', 'POST', { email, password });
                state.token = data.token || data; // Safely handle format {success:true, data: "tokenString"} or {success:true, data: {token:"..."}}
                if (typeof data === 'object' && data.token) state.token = data.token;
                
                localStorage.setItem("token", state.token);
                if (data.user) {
                    state.user = data.user;
                    localStorage.setItem("user", JSON.stringify(data.user));
                }
                
                showToast("Logged in successfully!");
                els.auth.emailInput.value = '';
                els.auth.passwordInput.value = '';
                app.showDashboard();
            }
        } catch (error) {
            console.error("Auth Error:", error);
        }
    },

    logout() {
        state.token = null;
        state.user = null;
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        app.showView('auth');
    },

    // Dashboard Module
    async showDashboard() {
        app.showView('dashboard');
        
        // Update Bottom Nav Active State
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector('.nav-item:first-child').classList.add('active');

        try {
            const groups = await apiCall('/groups', 'GET');
            state.groups = groups || [];
            app.renderGroups();
        } catch (error) {
            console.error(error);
        }
    },

    renderGroups() {
        els.dashboard.grid.innerHTML = '';
        if (!state.groups || state.groups.length === 0) {
            els.dashboard.emptyState.classList.remove('hidden');
            els.dashboard.grid.classList.add('hidden');
            return;
        }

        els.dashboard.emptyState.classList.add('hidden');
        els.dashboard.grid.classList.remove('hidden');

        state.groups.forEach(group => {
            const membersCount = group.members ? group.members.length : 0;
            const groupId = group._id || group.id;
            
            const card = document.createElement('div');
            card.className = 'card group-card';
            card.onclick = () => app.openGroupDetails(groupId, group.name);
            card.innerHTML = `
                <div>
                    <h3>${group.name}</h3>
                    <div class="meta">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        ${membersCount} member${membersCount !== 1 ? 's' : ''}
                    </div>
                </div>
                <button class="btn btn-outline btn-block">View Details</button>
            `;
            els.dashboard.grid.appendChild(card);
        });
    },

    async handleCreateGroup(e) {
        e.preventDefault();
        const nameInput = document.getElementById('newGroupName');
        const name = nameInput.value;

        try {
            await apiCall('/groups/create', 'POST', { name });
            showToast("Group created successfully!");
            app.closeModal('createGroupModal');
            nameInput.value = '';
            app.showDashboard(); 
        } catch (error) {
             console.error(error);
        }
    },

    // Group Details Module
    async openGroupDetails(groupId, groupName) {
        state.currentGroupId = groupId;
        els.group.name.textContent = groupName;
        app.showView('groupDetails');

        try {
            const expenses = await apiCall(`/expenses/${groupId}`, 'GET');
            state.expenses = expenses || [];
            app.renderGroupDetails();
        } catch (error) {
             console.error(error);
        }
    },

    renderGroupDetails() {
        app.renderExpenses();
        app.renderSettlements();
    },

    renderExpenses() {
        els.group.expensesList.innerHTML = '';
        if (!state.expenses || state.expenses.length === 0) {
            els.group.expensesList.classList.add('hidden');
            els.group.expensesEmpty.classList.remove('hidden');
            return;
        }

        els.group.expensesList.classList.remove('hidden');
        els.group.expensesEmpty.classList.add('hidden');

        const sortedExpenses = [...state.expenses].reverse();

        sortedExpenses.forEach(exp => {
            const paidByName = typeof exp.paidBy === 'object' && exp.paidBy.name ? exp.paidBy.name : (exp.paidBy || 'Someone');
            const dateStr = exp.date || exp.createdAt || new Date().toISOString();
            
            const item = document.createElement('div');
            item.className = 'expense-item';
            item.innerHTML = `
                <div class="expense-info">
                    <div class="desc">${exp.description || 'Expense'}</div>
                    <div class="meta">Paid by <strong>${paidByName}</strong> • ${formatDate(dateStr)}</div>
                </div>
                <div class="expense-amount text-primary">
                    ${formatCurrency(exp.amount)}
                </div>
            `;
            els.group.expensesList.appendChild(item);
        });
    },

    renderSettlements() {
        els.group.settlementsList.innerHTML = '';
        
        if (state.expenses.length === 0) {
            els.group.settlementsList.classList.add('hidden');
            els.group.settlementsEmpty.classList.remove('hidden');
            return;
        }

        // Ideally the API would provide settlements array. Assuming it doesn't and relying purely on generic UI matching.
        els.group.settlementsList.classList.add('hidden');
        els.group.settlementsEmpty.classList.remove('hidden');
        els.group.settlementsEmpty.innerHTML = `<p class="text-muted text-sm">Settlement calculation occurs dynamically via backend services.</p>`;
    },

    async handleAddExpense(e) {
        e.preventDefault();
        const desc = document.getElementById('expenseDesc').value;
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const splitType = document.getElementById('expenseSplitType').value;
        
        // MVP: Send empty participants or self to avoid MongoDB ObjectId casting errors 
        // until a full User tagging system is built.
        const participants = [];

        const payload = {
            description: desc,
            amount: amount,
            splitType: splitType,
            participants: participants
        };

        try {
            await apiCall(`/expenses/${state.currentGroupId}/create`, 'POST', payload);
            showToast("Expense added successfully!");
            app.closeModal('addExpenseModal');
            document.getElementById('addExpenseForm').reset();
            
            // Refresh group details view
            app.openGroupDetails(state.currentGroupId, els.group.name.textContent);
        } catch (error) {
             console.error(error);
        }
    }
};

// Start
document.addEventListener('DOMContentLoaded', init);
