/* ============================================
   SMART TASK MANAGER - PREMIUM JAVASCRIPT
   ============================================ */

// Global Variables
let tasks = [];
let filteredTasks = [];
let taskToDelete = null;
let streak = 0;
let lastCompletedDate = null;

// DOM Elements
const landingAnimation = document.getElementById('landingAnimation');
const app = document.getElementById('app');
const taskForm = document.getElementById('taskForm');
const tasksGrid = document.getElementById('tasksGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const sortSelect = document.getElementById('sortSelect');
const editModal = document.getElementById('editModal');
const deleteModal = document.getElementById('deleteModal');
const editForm = document.getElementById('editForm');
const themeToggle = document.getElementById('themeToggle');
const currentDate = document.getElementById('currentDate');
const currentYear = document.getElementById('currentYear');
const toastContainer = document.getElementById('toastContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const importFileInput = document.getElementById('importFileInput');

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadFromLocalStorage();
    initializeTheme();
    updateCurrentDate();
    updateCurrentYear();
    setupEventListeners();
    renderTasks();
    updateStatistics();
    updateProgress();
    renderCalendar();
    updateStreak();
    updateDailyGoal();
    renderWeeklyChart();
    
    // Remove landing animation after 3 seconds
    setTimeout(() => {
        landingAnimation.style.display = 'none';
        app.classList.remove('hidden');
    }, 3000);
}

// ============================================
// LOCAL STORAGE
// ============================================
function loadFromLocalStorage() {
    const storedTasks = localStorage.getItem('smartTasks');
    const storedTheme = localStorage.getItem('smartTheme');
    const storedStreak = localStorage.getItem('smartStreak');
    const storedLastDate = localStorage.getItem('smartLastDate');
    
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    
    if (storedTheme === 'light') {
        document.body.classList.add('light-mode');
    }
    
    if (storedStreak) {
        streak = parseInt(storedStreak);
    }
    
    if (storedLastDate) {
        lastCompletedDate = new Date(storedLastDate);
    }
    
    checkStreakReset();
}

function saveToLocalStorage() {
    localStorage.setItem('smartTasks', JSON.stringify(tasks));
    localStorage.setItem('smartStreak', streak.toString());
    localStorage.setItem('smartLastDate', lastCompletedDate ? lastCompletedDate.toISOString() : '');
}

// ============================================
// THEME MANAGEMENT
// ============================================
function initializeTheme() {
    const storedTheme = localStorage.getItem('smartTheme');
    if (storedTheme === 'light') {
        document.body.classList.add('light-mode');
    }
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('smartTheme', isLight ? 'light' : 'dark');
}

// ============================================
// DATE FUNCTIONS
// ============================================
function updateCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDate.textContent = now.toLocaleDateString('en-US', options);
}

function updateCurrentYear() {
    currentYear.textContent = new Date().getFullYear();
}

function formatDate(dateString) {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

function getDaysUntilDue(dueDate) {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Task Form
    taskForm.addEventListener('submit', handleAddTask);
    document.getElementById('resetForm').addEventListener('click', resetTaskForm);
    document.getElementById('voiceInputBtn').addEventListener('click', startVoiceInput);
    
    // Search and Filter
    searchInput.addEventListener('input', handleSearch);
    filterSelect.addEventListener('change', handleFilter);
    sortSelect.addEventListener('change', handleSort);
    
    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Modals
    document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
    document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
    document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', confirmDeleteTask);
    editForm.addEventListener('submit', handleEditTask);
    
    // Export/Import
    document.getElementById('exportPdf').addEventListener('click', exportToPdf);
    document.getElementById('exportCsv').addEventListener('click', exportToCsv);
    document.getElementById('importJson').addEventListener('click', () => importFileInput.click());
    importFileInput.addEventListener('change', importFromJson);
    
    // Keyboard Shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Close modals on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });
}

// ============================================
// CRUD OPERATIONS
// ============================================
function handleAddTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value.trim();
    const category = document.getElementById('taskCategory').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const description = document.getElementById('taskDescription').value.trim();
    const notes = document.getElementById('taskNotes').value.trim();
    
    if (!title) {
        showToast('Please enter a task title', 'error');
        return;
    }
    
    const newTask = {
        id: Date.now().toString(),
        title,
        category,
        priority,
        dueDate,
        description,
        notes,
        status: 'pending',
        createdAt:new Date().toISOString(),
        completedAt: null,
        favorite: false,
        pinned: false
    };
    
    tasks.unshift(newTask);
    saveToLocalStorage();
    renderTasks();
    updateStatistics();
    updateProgress();
    renderCalendar();
    resetTaskForm();
    showToast('Task added successfully!', 'success');
}

function handleEditTask(e) {
    e.preventDefault();
    
    const taskId = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTitle').value.trim();
    const category = document.getElementById('editCategory').value;
    const priority = document.getElementById('editPriority').value;
    const dueDate = document.getElementById('editDueDate').value;
    const status = document.getElementById('editStatus').value;
    const description = document.getElementById('editDescription').value.trim();
    const notes = document.getElementById('editNotes').value.trim();
    
    if (!title) {
        showToast('Please enter a task title', 'error');
        return;
    }
    
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        const oldStatus = tasks[taskIndex].status;
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            title,
            category,
            priority,
            dueDate,
            status,
            description,
            notes
        };
        
        // Update completion date if status changed
        if (oldStatus !== status && status === 'completed') {
            tasks[taskIndex].completedAt = new Date().toISOString();
            updateStreakOnComplete();
        } else if (oldStatus !== status && status === 'pending') {
            tasks[taskIndex].completedAt = null;
        }
        
        saveToLocalStorage();
        renderTasks();
        updateStatistics();
        updateProgress();
        closeEditModal();
        showToast('Task updated successfully!', 'success');
    }
}

function deleteTask(taskId) {
    taskToDelete = taskId;
    deleteModal.classList.remove('hidden');
}

function confirmDeleteTask() {
    if (taskToDelete) {
        tasks = tasks.filter(t => t.id !== taskToDelete);
        saveToLocalStorage();
        renderTasks();
        updateStatistics();
        updateProgress();
        renderCalendar();
        closeDeleteModal();
        showToast('Task deleted successfully!', 'success');
        taskToDelete = null;
    }
}

function toggleTaskComplete(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].status = tasks[taskIndex].status === 'completed' ? 'pending' : 'completed';
        tasks[taskIndex].completedAt = tasks[taskIndex].status === 'completed' ? new Date().toISOString() : null;
        
        if (tasks[taskIndex].status === 'completed') {
            updateStreakOnComplete();
        }
        
        saveToLocalStorage();
        renderTasks();
        updateStatistics();
        updateProgress();
        
        const message = tasks[taskIndex].status === 'completed' ? 'Task completed!' : 'Task marked as pending';
        showToast(message, 'success');
    }
}

function toggleTaskFavorite(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].favorite = !tasks[taskIndex].favorite;
        saveToLocalStorage();
        renderTasks();
    }
}

function toggleTaskPin(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].pinned = !tasks[taskIndex].pinned;
        saveToLocalStorage();
        renderTasks();
    }
}

// ============================================
// RENDER TASKS
// ============================================
function renderTasks() {
    applyFiltersAndSort();
    
    if (filteredTasks.length === 0) {
        tasksGrid.innerHTML = '';
        emptyState.classList.remove('hidden');
        document.getElementById('tasksCount').textContent = '0';
        return;
    }
    
    emptyState.classList.add('hidden');
    document.getElementById('tasksCount').textContent = filteredTasks.length;
    
    tasksGrid.innerHTML = filteredTasks.map(task => createTaskCard(task)).join('');
    
    // Add event listeners to task buttons
    filteredTasks.forEach(task => {
        document.getElementById(`complete-${task.id}`)?.addEventListener('click', () => toggleTaskComplete(task.id));
        document.getElementById(`edit-${task.id}`)?.addEventListener('click', () => openEditModal(task.id));
        document.getElementById(`delete-${task.id}`)?.addEventListener('click', () => deleteTask(task.id));
        document.getElementById(`favorite-${task.id}`)?.addEventListener('click', () => toggleTaskFavorite(task.id));
        document.getElementById(`pin-${task.id}`)?.addEventListener('click', () => toggleTaskPin(task.id));
    });
}

function createTaskCard(task) {
    const isCompleted = task.status === 'completed';
    const isOverdue = !isCompleted && task.dueDate && isOverdue(task.dueDate);
    const daysUntil = getDaysUntilDue(task.dueDate);
    
    let dueDateText = formatDate(task.dueDate);
    if (daysUntil !== null) {
        if (daysUntil < 0) {
            dueDateText = `Overdue by ${Math.abs(daysUntil)} days`;
        } else if (daysUntil === 0) {
            dueDateText = 'Due today';
        } else if (daysUntil === 1) {
            dueDateText = 'Due tomorrow';
        } else {
            dueDateText = `Due in ${daysUntil} days`;
        }
    }
    
    return `
        <div class="task-card priority-${task.priority} ${isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}">
            <div class="task-header">
                <h3 class="task-title">${escapeHtml(task.title)}</h3>
                ${task.pinned ? '<span class="badge" style="background: var(--primary); color: white;">📌 Pinned</span>' : ''}
            </div>
            
            <div class="task-badges">
                ${task.category ? `<span class="badge badge-category">${task.category}</span>` : ''}
                <span class="badge badge-priority ${task.priority}">${task.priority}</span>
                ${isCompleted ? '<span class="badge" style="background: var(--success); color: white;">✓ Completed</span>' : ''}
                ${isOverdue ? '<span class="badge" style="background: var(--danger); color: white;">⚠ Overdue</span>' : ''}
            </div>
            
            ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
            ${task.notes ? `<div class="task-notes">📝 ${escapeHtml(task.notes)}</div>` : ''}
            
            <div class="task-meta">
                <div class="task-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>${dueDateText}</span>
                </div>
                <div class="task-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>Created: ${formatDate(task.createdAt)}</span>
                </div>
            </div>
            
            <div class="task-actions">
                <button class="task-btn complete" id="complete-${task.id}" title="${isCompleted ? 'Mark as pending' : 'Mark as complete'}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        ${isCompleted ? 
                            '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>' :
                            '<polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>'
                        }
                    </svg>
                </button>
                <button class="task-btn favorite ${task.favorite ? 'active' : ''}" id="favorite-${task.id}" title="Favorite">
                    <svg viewBox="0 0 24 24" fill="${task.favorite ? 'currentColor' : 'none'}" stroke="currentColor">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                </button>
                <button class="task-btn pin ${task.pinned ? 'active' : ''}" id="pin-${task.id}" title="Pin">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <line x1="12" y1="17" x2="12" y2="22"></line>
                        <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"></path>
                    </svg>
                </button>
                <button class="task-btn edit" id="edit-${task.id}" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="task-btn delete" id="delete-${task.id}" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
    `;
}

// ============================================
// SEARCH, FILTER, SORT
// ============================================
function handleSearch() {
    applyFiltersAndSort();
    renderTasks();
}

function handleFilter() {
    applyFiltersAndSort();
    renderTasks();
}

function handleSort() {
    applyFiltersAndSort();
    renderTasks();
}

function applyFiltersAndSort() {
    const searchTerm = searchInput.value.toLowerCase();
    const filter = filterSelect.value;
    const sort = sortSelect.value;
    
    // Filter
    filteredTasks = tasks.filter(task => {
        const matchesSearch = 
            task.title.toLowerCase().includes(searchTerm) ||
            (task.description && task.description.toLowerCase().includes(searchTerm)) ||
            (task.category && task.category.toLowerCase().includes(searchTerm));
        
        let matchesFilter = true;
        switch (filter) {
            case 'completed':
                matchesFilter = task.status === 'completed';
                break;
            case 'pending':
                matchesFilter = task.status === 'pending';
                break;
            case 'high':
                matchesFilter = task.priority === 'high';
                break;
            case 'medium':
                matchesFilter = task.priority === 'medium';
                break;
            case 'low':
                matchesFilter = task.priority === 'low';
                break;
            case 'work':
            case 'study':
            case 'personal':
            case 'shopping':
                matchesFilter = task.category === filter;
                break;
        }
        
        return matchesSearch && matchesFilter;
    });
    
    // Sort
    filteredTasks.sort((a, b) => {
        switch (sort) {
            case 'newest':
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'oldest':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'priority':
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            case 'alphabetical':
                return a.title.localeCompare(b.title);
            case 'deadline':
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            default:
                return 0;
        }
    });
    
    // Pinned tasks first
    filteredTasks.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
}

// ============================================
// STATISTICS
// ============================================
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const highPriority = tasks.filter(t => t.priority === 'high' && t.status === 'pending').length;
    
    animateCounter('totalTasks', total);
    animateCounter('completedTasks', completed);
    animateCounter('pendingTasks', pending);
    animateCounter('highPriorityTasks', highPriority);
}

function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    const currentValue = parseInt(element.textContent) || 0;
    const duration = 500;
    const steps = 20;
    const increment = (targetValue - currentValue) / steps;
    let step = 0;
    
    const timer = setInterval(() => {
        step++;
        const newValue = Math.round(currentValue + (increment * step));
        element.textContent = newValue;
        
        if (step >= steps) {
            element.textContent = targetValue;
            clearInterval(timer);
        }
    }, duration / steps);
}

// ============================================
// PROGRESS
// ============================================
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Update circle
    const circle = document.querySelector('.progress-ring-circle');
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;
    
    circle.style.strokeDashoffset = offset;
    document.getElementById('progressPercent').textContent = percentage;
}

// ============================================
// CALENDAR
// ============================================
function renderCalendar() {
    const calendar = document.getElementById('miniCalendar');
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    // Get task dates
    const taskDates = new Set();
    tasks.forEach(task => {
        if (task.dueDate) {
            const date = new Date(task.dueDate);
            if (date.getMonth() === month && date.getFullYear() === year) {
                taskDates.add(date.getDate());
            }
        }
    });
    
    let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => 
        `<div class="calendar-day" style="font-weight: 600; font-size: 0.75rem;">${day}</div>`
    ).join('');
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
        html += '<div class="calendar-day"></div>';
    }
    
    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
        const isToday = day === today;
        const hasTask = taskDates.has(day);
        html += `<div class="calendar-day ${isToday ? 'today' : ''} ${hasTask ? 'has-task' : ''}">${day}</div>`;
    }
    
    calendar.innerHTML = html;
}

// ============================================
// STREAK
// ============================================
function checkStreakReset() {
    if (lastCompletedDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const lastDate = new Date(lastCompletedDate);
        lastDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays > 1) {
            streak = 0;
            saveToLocalStorage();
        }
    }
}

function updateStreakOnComplete() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (lastCompletedDate) {
        const lastDate = new Date(lastCompletedDate);
        lastDate.setHours(0, 0, 0, 0);
        const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            streak++;
        } else if (diffDays > 1) {
            streak = 1;
        }
    } else {
        streak = 1;
    }
    
    lastCompletedDate = today;
    saveToLocalStorage();
    updateStreak();
}

function updateStreak() {
    document.getElementById('currentStreak').textContent = streak;
}

// ============================================
// DAILY GOAL
// ============================================
function updateDailyGoal() {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(t => 
        new Date(t.completedAt).toDateString() === today
    ).length;
    
    const goal = 5;
    const progress = Math.min(todayTasks, goal);
    const percentage = (progress / goal) * 100;
    
    document.getElementById('goalFill').style.width = `${percentage}%`;
    document.getElementById('goalProgress').textContent = progress;
}

// ============================================
// WEEKLY CHART
// ============================================
function renderWeeklyChart() {
    const canvas = document.getElementById('weeklyChart');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.parentElement.offsetWidth - 48;
    canvas.height = 200;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    
    // Get last 7 days data
    const days = [];
    const completedCounts = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toDateString();
        
        days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        const count = tasks.filter(t => 
            t.completedAt && new Date(t.completedAt).toDateString() === dateStr
        ).length;
        completedCounts.push(count);
    }
    
    const maxCount = Math.max(...completedCounts, 1);
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw bars
    const barWidth = (width - padding * 2) / 7 - 10;
    
    days.forEach((day, index) => {
        const x = padding + index * (barWidth + 10);
        const barHeight = (completedCounts[index] / maxCount) * (height - padding * 2);
        const y = height - padding - barHeight;
        
        // Draw bar
        const gradient = ctx.createLinearGradient(x, y, x, height - padding);
        gradient.addColorStop(0, '#2563EB');
        gradient.addColorStop(1, '#22C55E');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 5);
        ctx.fill();
        
        // Draw label
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(day, x + barWidth / 2, height - padding + 20);
        
        // Draw count
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Segoe UI';
        ctx.fillText(completedCounts[index], x + barWidth / 2, y - 5);
    });
}

// ============================================
// MODALS
// ============================================
function openEditModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTitle').value = task.title;
    document.getElementById('editCategory').value = task.category || '';
    document.getElementById('editPriority').value = task.priority;
    document.getElementById('editDueDate').value = task.dueDate || '';
    document.getElementById('editStatus').value = task.status;
    document.getElementById('editDescription').value = task.description || '';
    document.getElementById('editNotes').value = task.notes || '';
    
    editModal.classList.remove('hidden');
}

function closeEditModal() {
    editModal.classList.add('hidden');
}

function closeDeleteModal() {
    deleteModal.classList.add('hidden');
    taskToDelete = null;
}

// ============================================
// FORM RESET
// ============================================
function resetTaskForm() {
    taskForm.reset();
    document.getElementById('taskPriority').value = 'medium';
}

// ============================================
// VOICE INPUT
// ============================================
function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showToast('Voice input is not supported in your browser', 'error');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => {
        showToast('Listening...', 'info');
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        document.getElementById('taskTitle').value = transcript;
        showToast('Voice input captured!', 'success');
    };
    
    recognition.onerror = (event) => {
        showToast('Voice input error: ' + event.error, 'error');
    };
    
    recognition.onend = () => {
        recognition.stop();
    };
    
    recognition.start();
}

// ============================================
// EXPORT/IMPORT
// ============================================
function exportToPdf() {
    showToast('Preparing PDF export...', 'info');
    
    // Create a simple text-based PDF-like export
    let content = 'SMART TASK MANAGER - TASK EXPORT\n';
    content += '================================\n\n';
    content += `Export Date: ${new Date().toLocaleString()}\n\n`;
    
    tasks.forEach((task, index) => {
        content += `${index + 1}. ${task.title}\n`;
        content += `   Status: ${task.status}\n`;
        content += `   Priority: ${task.priority}\n`;
        if (task.category) content += `   Category: ${task.category}\n`;
        if (task.dueDate) content += `   Due Date: ${formatDate(task.dueDate)}\n`;
        if (task.description) content += `   Description: ${task.description}\n`;
        content += '\n';
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks-export.txt';
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('Export completed!', 'success');
}

function exportToCsv() {
    const headers = ['Title', 'Status', 'Priority', 'Category', 'Due Date', 'Description', 'Notes', 'Created At'];
    const rows = tasks.map(task => [
        `"${task.title}"`,
        task.status,
        task.priority,
        task.category || '',
        task.dueDate || '',
        `"${(task.description || '').replace(/"/g, '""')}"`,
        `"${(task.notes || '').replace(/"/g, '""')}"`,
        task.createdAt
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks-export.csv';
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('CSV export completed!', 'success');
}

function importFromJson(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedTasks = JSON.parse(event.target.result);
            if (Array.isArray(importedTasks)) {
                tasks = [...tasks, ...importedTasks];
                saveToLocalStorage();
                renderTasks();
                updateStatistics();
                updateProgress();
                renderCalendar();
                showToast(`Imported ${importedTasks.length} tasks!`, 'success');
            } else {
                showToast('Invalid JSON format', 'error');
            }
        } catch (error) {
            showToast('Error parsing JSON file', 'error');
        }
    };
    reader.readAsText(file);
    
    e.target.value = '';
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastSlideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
function handleKeyboardShortcuts(e) {
    // Escape to close modals
    if (e.key === 'Escape') {
        if (!editModal.classList.contains('hidden')) {
            closeEditModal();
        } else if (!deleteModal.classList.contains('hidden')) {
            closeDeleteModal();
        }
    }
    
    // Enter to add task (when in task title input)
    if (e.key === 'Enter' && document.activeElement.id === 'taskTitle') {
        e.preventDefault();
        taskForm.dispatchEvent(new Event('submit'));
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// BROWSER NOTIFICATIONS
// ============================================
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

function checkDueTasks() {
    if ('Notification' in window && Notification.permission === 'granted') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        tasks.forEach(task => {
            if (task.dueDate && task.status === 'pending') {
                const dueDate = new Date(task.dueDate);
                dueDate.setHours(0, 0, 0, 0);
                const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
                
                if (daysUntil === 0 || daysUntil === 1) {
                    new Notification('Task Due Soon', {
                        body: `"${task.title}" is due ${daysUntil === 0 ? 'today' : 'tomorrow'}!`,
                        icon: '✔'
                    });
                }
            }
        });
    }
}

// Check for due tasks every hour
setInterval(checkDueTasks, 3600000);

// Request notification permission on load
requestNotificationPermission();