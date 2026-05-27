// ===== DOM Elements =====
const plannerForm = document.getElementById('plannerForm');
const activityNameInput = document.getElementById('activityName');
const activityCategoryInput = document.getElementById('activityCategory');
const activityDateInput = document.getElementById('activityDate');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const tasksContainer = document.getElementById('tasksContainer');
const emptyState = document.getElementById('emptyState');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');
const tasksFooter = document.getElementById('tasksFooter');
const clearAllBtn = document.getElementById('clearAllBtn');
const themeToggle = document.getElementById('themeToggle');
const totalTasksElement = document.getElementById('totalTasks');
const completedTasksElement = document.getElementById('completedTasks');
const livePreview = document.getElementById('livePreview');
const previewText = document.getElementById('previewText');
const previewIcon = document.getElementById('previewIcon');
const filterButtons = document.querySelectorAll('.filter-btn');
const loadingSpinner = document.getElementById('loadingSpinner');
const btnText = document.querySelector('.btn-text');
const hamburger = document.getElementById('hamburger');
const navbarMenu = document.querySelector('.navbar-menu');

// Error message elements
const errorName = document.getElementById('errorName');
const errorCategory = document.getElementById('errorCategory');
const errorDate = document.getElementById('errorDate');

// ===== Data Storage =====
let tasksList = JSON.parse(localStorage.getItem('tasksList')) || [];
let currentFilter = 'all';

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize AOS
    AOS.init({
        duration: 800,
        easing: 'ease-in-out-cubic',
        once: true,
        offset: 100
    });

    // Initialize theme
    initializeTheme();

    // Render tasks
    renderTasks();

    // Update stats
    updateStats();

    // Add event listeners
    addEventListeners();

    // Set minimum date to today
    setMinimumDate();
});

// ===== Theme Management =====
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

// ===== Event Listeners =====
function addEventListeners() {
    // Form submission
    plannerForm.addEventListener('submit', handleFormSubmit);

    // Reset button
    resetBtn.addEventListener('click', handleReset);

    // Input validation on blur
    activityNameInput.addEventListener('blur', validateName);
    activityCategoryInput.addEventListener('blur', validateCategory);
    activityDateInput.addEventListener('blur', validateDate);

    // Live preview
    activityNameInput.addEventListener('input', updateLivePreview);
    activityCategoryInput.addEventListener('change', updateLivePreview);

    // Clear error on input
    activityNameInput.addEventListener('input', () => {
        clearError(errorName, activityNameInput);
        updateLivePreview();
    });
    activityCategoryInput.addEventListener('change', () => {
        clearError(errorCategory, activityCategoryInput);
        updateLivePreview();
    });
    activityDateInput.addEventListener('change', () => {
        clearError(errorDate, activityDateInput);
        updateLivePreview();
    });

    // Clear all button
    clearAllBtn.addEventListener('click', handleClearAll);

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Mobile navigation toggle
    if (hamburger && navbarMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navbarMenu.classList.toggle('active');
        });

        document.querySelectorAll('.navbar-menu .nav-link').forEach(link => {
            link.addEventListener('click', () => {
                if (navbarMenu.classList.contains('active')) {
                    hamburger.classList.remove('active');
                    navbarMenu.classList.remove('active');
                }
            });
        });
    }
}

// ===== Live Preview =====

function updateLivePreview() {
    const name = activityNameInput.value.trim();
    const category = activityCategoryInput.value;

    if (name || category) {
        livePreview.style.display = 'block';
        previewText.textContent = name || 'Nama aktivitas...';

        // Update category icon
        const categoryEmoji = {
            'Kuliah': '📚',
            'Pekerjaan': '💼',
            'Olahraga': '⚽',
            'Nongkrong': '☕',
            'Belanja': '🛍️',
            'Kesehatan': '🏥',
            'Hiburan': '🎮',
            'Lainnya': '📌'
        };
        previewIcon.textContent = categoryEmoji[category] || '•';
    } else {
        livePreview.style.display = 'none';
    }
}

// ===== Form Validation =====
function validateName() {
    const value = activityNameInput.value.trim();
    if (value === '') {
        showError(errorName, activityNameInput, 'Nama aktivitas tidak boleh kosong');
        return false;
    }
    if (value.length < 3) {
        showError(errorName, activityNameInput, 'Nama aktivitas minimal 3 karakter');
        return false;
    }
    clearError(errorName, activityNameInput);
    return true;
}

function validateCategory() {
    const value = activityCategoryInput.value;
    if (value === '') {
        showError(errorCategory, activityCategoryInput, 'Pilih kategori terlebih dahulu');
        return false;
    }
    clearError(errorCategory, activityCategoryInput);
    return true;
}

function validateDate() {
    const value = activityDateInput.value;
    if (value === '') {
        showError(errorDate, activityDateInput, 'Tanggal aktivitas tidak boleh kosong');
        return false;
    }

    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        showError(errorDate, activityDateInput, 'Tanggal aktivitas tidak boleh di masa lalu');
        return false;
    }

    clearError(errorDate, activityDateInput);
    return true;
}

function showError(errorElement, inputElement, message) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
    inputElement.classList.add('error');
}

function clearError(errorElement, inputElement) {
    errorElement.textContent = '';
    errorElement.classList.remove('show');
    inputElement.classList.remove('error');
}

function validateForm() {
    return validateName() && validateCategory() && validateDate();
}

// ===== Form Submission =====
function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    showLoadingState();

    // Simulate API call
    setTimeout(() => {
        const newTask = {
            id: Date.now(),
            name: activityNameInput.value.trim(),
            category: activityCategoryInput.value,
            date: activityDateInput.value,
            completed: false
        };

        tasksList.unshift(newTask);
        localStorage.setItem('tasksList', JSON.stringify(tasksList));

        plannerForm.reset();
        hideLoadingState();

        // Reset filter to all
        currentFilter = 'all';
        filterButtons.forEach(btn => btn.classList.remove('active'));
        filterButtons[0].classList.add('active');

        renderTasks();
        updateStats();
        showNotification('Aktivitas berhasil ditambahkan!');
        clearAllErrors();
        updateLivePreview();

        setTimeout(() => {
            document.getElementById('tasks-section').scrollIntoView({ behavior: 'smooth' });
        }, 300);
    }, 1000);
}

function handleReset() {
    plannerForm.reset();
    clearAllErrors();
    updateLivePreview();
}

function clearAllErrors() {
    clearError(errorName, activityNameInput);
    clearError(errorCategory, activityCategoryInput);
    clearError(errorDate, activityDateInput);
}

function showLoadingState() {
    submitBtn.disabled = true;
    btnText.style.opacity = '0';
    loadingSpinner.style.display = 'inline-block';
}

function hideLoadingState() {
    submitBtn.disabled = false;
    btnText.style.opacity = '1';
    loadingSpinner.style.display = 'none';
}

// ===== Render Tasks =====
function renderTasks() {
    let filteredTasks = tasksList;

    if (currentFilter === 'pending') {
        filteredTasks = tasksList.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasksList.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state" id="emptyState">
                <div class="empty-icon">
                    <i class="fas fa-tasks"></i>
                </div>
                <h3>Tidak ada aktivitas</h3>
                <p>Mulai tambahkan aktivitas untuk mengatur hari Anda</p>
            </div>
        `;
        tasksFooter.style.display = 'none';
        return;
    }

    tasksContainer.innerHTML = '';

    filteredTasks.forEach((task) => {
        const card = createTaskCard(task);
        tasksContainer.appendChild(card);
    });

    tasksFooter.style.display = tasksList.length > 0 ? 'flex' : 'none';
    if (window.AOS && typeof window.AOS.refresh === 'function') {
        window.AOS.refresh();
    }
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.setAttribute('data-aos', 'fade-up');
    card.setAttribute('data-task-id', task.id);

    const dateObj = new Date(task.date);
    const formattedDate = formatDate(dateObj);

    const categoryEmoji = {
        'Kuliah': '📚',
        'Pekerjaan': '💼',
        'Olahraga': '⚽',
        'Nongkrong': '☕',
        'Belanja': '🛍️',
        'Kesehatan': '🏥',
        'Hiburan': '🎮',
        'Lainnya': '📌'
    };

    card.innerHTML = `
        <div class="task-header">
            <div class="task-category">
                <span>${categoryEmoji[task.category] || '📌'}</span>
                ${task.category}
            </div>
        </div>
        <h3 class="task-title">${escapeHtml(task.name)}</h3>
        <div class="task-date">
            <i class="fas fa-calendar-alt"></i>
            <span>${formattedDate}</span>
        </div>
        <div class="task-actions">
            <button class="btn-icon btn-complete ${task.completed ? 'completed' : ''}" data-id="${task.id}" title="${task.completed ? 'Tandai Belum Selesai' : 'Tandai Selesai'}">
                <i class="fas ${task.completed ? 'fa-check' : 'fa-circle'}"></i>
            </button>
            <button class="btn-icon btn-delete" data-id="${task.id}" title="Hapus">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `;

    const completeBtn = card.querySelector('.btn-complete');
    const deleteBtn = card.querySelector('.btn-delete');

    completeBtn.addEventListener('click', () => handleToggleComplete(task.id));
    deleteBtn.addEventListener('click', () => handleDeleteTask(task.id));

    return card;
}

function formatDate(date) {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Toggle Complete =====
function handleToggleComplete(id) {
    const task = tasksList.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        localStorage.setItem('tasksList', JSON.stringify(tasksList));
        renderTasks();
        updateStats();
        showNotification(task.completed ? 'Aktivitas ditandai selesai!' : 'Aktivitas ditandai belum selesai');
    }
}

// ===== Delete Task =====
function handleDeleteTask(id) {
    if (confirm('Apakah Anda yakin ingin menghapus aktivitas ini?')) {
        tasksList = tasksList.filter(task => task.id !== id);
        localStorage.setItem('tasksList', JSON.stringify(tasksList));
        renderTasks();
        updateStats();
        showNotification('Aktivitas berhasil dihapus!');
    }
}

// ===== Clear All =====
function handleClearAll() {
    if (tasksList.length === 0) return;

    if (confirm('Apakah Anda yakin ingin menghapus SEMUA aktivitas? Tindakan ini tidak dapat dibatalkan.')) {
        tasksList = [];
        localStorage.removeItem('tasksList');
        renderTasks();
        updateStats();
        showNotification('Semua aktivitas berhasil dihapus!');
    }
}

// ===== Update Statistics =====
function updateStats() {
    const total = tasksList.length;
    const completed = tasksList.filter(task => task.completed).length;

    totalTasksElement.textContent = total;
    completedTasksElement.textContent = completed;
}

// ===== Notifications =====
function showNotification(message) {
    notificationText.textContent = message;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ===== Set Minimum Date =====
function setMinimumDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const minDate = `${year}-${month}-${day}`;
    activityDateInput.setAttribute('min', minDate);
}

// ===== Smooth Scroll Offset =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            const target = document.querySelector(href);
            const offsetTop = target.offsetTop - 70;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});
