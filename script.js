// ===== TASK REMINDER APP JAVASCRIPT =====

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    
    // Get DOM elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    
    // Statistics elements
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const pendingTasksEl = document.getElementById('pendingTasks');
    
    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Task storage (in a real app, this would be localStorage or a database)
    let tasks = [];
    let currentFilter = 'all';
    
    // ===== TASK MANAGEMENT FUNCTIONS =====
    
    // Add a new task
    function addTask(taskText) {
        if (taskText.trim() === '') {
            showNotification('Please enter a task!', 'error');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: taskText.trim(),
            completed: false,
            createdAt: new Date()
        };
        
        tasks.push(newTask);
        renderTasks();
        updateStatistics();
        showNotification('Task added successfully!', 'success');
    }
    
    // Delete a task
    function deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.classList.add('removing');
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== taskId);
                renderTasks();
                updateStatistics();
                showNotification('Task deleted!', 'info');
            }, 300);
        }
    }
    
    // Toggle task completion
    function toggleTask(taskId) {
        const task = tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            renderTasks();
            updateStatistics();
            const message = task.completed ? 'Task completed!' : 'Task marked as pending';
            showNotification(message, 'info');
        }
    }
    
    // Clear all completed tasks
    function clearCompleted() {
        const completedCount = tasks.filter(task => task.completed).length;
        if (completedCount === 0) {
            showNotification('No completed tasks to clear!', 'info');
            return;
        }
        
        tasks = tasks.filter(task => !task.completed);
        renderTasks();
        updateStatistics();
        showNotification(`${completedCount} completed task(s) cleared!`, 'success');
    }
    
    // ===== RENDERING FUNCTIONS =====
    
    // Render all tasks based on current filter
    function renderTasks() {
        const filteredTasks = getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            taskList.style.display = 'none';
            emptyState.style.display = 'block';
            updateEmptyStateMessage();
        } else {
            taskList.style.display = 'flex';
            emptyState.style.display = 'none';
        }
        
        taskList.innerHTML = '';
        
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }
    
    // Create a task element
    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-task-id', task.id);
        
        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="task-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return li;
    }
    
    // Get filtered tasks based on current filter
    function getFilteredTasks() {
        switch (currentFilter) {
            case 'completed':
                return tasks.filter(task => task.completed);
            case 'pending':
                return tasks.filter(task => !task.completed);
            default:
                return tasks;
        }
    }
    
    // Update statistics
    function updateStatistics() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        totalTasksEl.textContent = total;
        completedTasksEl.textContent = completed;
        pendingTasksEl.textContent = pending;
    }
    
    // Update empty state message based on filter
    function updateEmptyStateMessage() {
        const emptyStateTitle = emptyState.querySelector('h3');
        const emptyStateText = emptyState.querySelector('p');
        
        switch (currentFilter) {
            case 'completed':
                emptyStateTitle.textContent = 'No completed tasks!';
                emptyStateText.textContent = 'Complete some tasks to see them here.';
                break;
            case 'pending':
                emptyStateTitle.textContent = 'No pending tasks!';
                emptyStateText.textContent = 'All tasks are completed. Great job!';
                break;
            default:
                emptyStateTitle.textContent = 'No tasks yet!';
                emptyStateText.textContent = 'Add your first task above to get started.';
        }
    }
    
    // ===== FILTER FUNCTIONS =====
    
    // Set active filter
    function setFilter(filter) {
        currentFilter = filter;
        
        // Update filter buttons
        filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        renderTasks();
    }
    
    // ===== UTILITY FUNCTIONS =====
    
    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Show notification
    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
        });
        
        // Set background color based on type
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            info: '#17a2b8',
            warning: '#ffc107'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // ===== EVENT LISTENERS =====
    
    // Add task button click
    addTaskBtn.addEventListener('click', function() {
        addTask(taskInput.value);
        taskInput.value = '';
        taskInput.focus();
    });
    
    // Add task on Enter key
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask(taskInput.value);
            taskInput.value = '';
        }
    });
    
    // Clear completed tasks
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            setFilter(this.dataset.filter);
        });
    });
    
    // ===== GLOBAL FUNCTIONS (for onclick handlers) =====
    
    // Make functions globally available for onclick handlers
    window.toggleTask = toggleTask;
    window.deleteTask = deleteTask;
    
    // ===== INITIALIZATION =====
    
    // Initialize the app
    function init() {
        renderTasks();
        updateStatistics();
        taskInput.focus();
        
        // Add some sample tasks for demonstration
        if (tasks.length === 0) {
            addTask('Welcome to Task Reminder!');
            addTask('Click the checkbox to mark tasks as complete');
            addTask('Use the delete button to remove tasks');
            addTask('Try the filter buttons to organize your tasks');
        }
        
        console.log('Task Reminder App initialized successfully!');
    }
    
    // Start the app
    init();
});
