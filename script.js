// Data
let tasks = [];
let filter = 'all';
let editing = null;
let pickedDate = null;
let month = new Date();

// Load saved tasks
window.onload = () => {
    const saved = localStorage.getItem('tasks');
    if (saved) tasks = JSON.parse(saved);
    showTasks();
    showCalendar();
};

// Save tasks
function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Open/Close Calendar
document.getElementById('calendarBtn').onclick = () => {
    document.getElementById('calendarModal').classList.add('show');
    showCalendar();
};

document.querySelector('.close-btn').onclick = () => {
    document.getElementById('calendarModal').classList.remove('show');
};

// Calendar Navigation
document.getElementById('prevMonth').onclick = () => {
    month.setMonth(month.getMonth() - 1);
    showCalendar();
};

document.getElementById('nextMonth').onclick = () => {
    month.setMonth(month.getMonth() + 1);
    showCalendar();
};

// Add date to input
document.getElementById('confirmDate').onclick = () => {
    if (pickedDate) {
        const input = document.getElementById('taskInput');
        input.value = `${input.value} (${pickedDate})`.trim();
        document.getElementById('calendarModal').classList.remove('show');
    }
};

// Add Task
function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    
    if (text === '') {
        alert('Please enter a task!');
        return;
    }
    
    tasks.push({
        id: Date.now(),
        text: text,
        done: false
    });
    
    input.value = '';
    pickedDate = null;
    save();
    showTasks();
}

document.getElementById('addBtn').onclick = addTask;
document.getElementById('taskInput').onkeydown= (e) => {
    if (e.key === 'Enter') addTask();
};

// Toggle Task Done/Undone
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.done = !task.done;
        save();
        showTasks();
    }
}

// Delete Task
function removeTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
    showTasks();
}

// Edit Task
function editTask(id) {
    editing = id;
    showTasks();
}

function saveTask(id) {
    const input = document.getElementById('edit-' + id);
    const text = input.value.trim();
    
    if (text === '') {
        alert('Task cannot be empty!');
        return;
    }
    
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.text = text;
        editing = null;
        save();
        showTasks();
    }
}

function cancelTask() {
    editing = null;
    showTasks();
}

// Filter Buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.filter-btn').forEach(b => {
            b.classList.remove('active');
        });
        btn.classList.add('active');
        filter = btn.dataset.filter;
        showTasks();
    };
});

// Clear Completed
document.getElementById('clearCompleted').onclick = () => {
    tasks = tasks.filter(t => !t.done);
    save();
    showTasks();
};

// Show Calendar
function showCalendar() {
    const year = month.getFullYear();
    const monthNum = month.getMonth();
    
    // Show month name
    const monthName = new Date(year, monthNum).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });
    document.getElementById('monthYear').textContent = monthName;
    
    const days = document.getElementById('calendarDays');
    days.innerHTML = '';
    
    // Add day names
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(name => {
        const div = document.createElement('div');
        div.className = 'calendar-day-header';
        div.textContent = name;
        days.appendChild(div);
    });
    
    // Calculate calendar
    const firstDay = new Date(year, monthNum, 1).getDay();
    const daysInMonth = new Date(year, monthNum + 1, 0).getDate();
    const prevMonthDays = new Date(year, monthNum, 0).getDate();
    
    // Previous month (grayed out)
    for (let i = firstDay - 1; i >= 0; i--) {
        const div = document.createElement('div');
        div.className = 'calendar-day other-month';
        div.textContent = prevMonthDays - i;
        days.appendChild(div);
    }
    
    // Current month
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const div = document.createElement('div');
        div.className = 'calendar-day';
        div.textContent = day;
        
        // Highlight today
        if (day === today.getDate() && 
            monthNum === today.getMonth() && 
            year === today.getFullYear()) {
            div.classList.add('today');
        }
        
        // Show selected date
        const dateString = `${year}-${String(monthNum + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (pickedDate === dateString) {
            div.classList.add('selected');
        }
        
        // Click to select
        div.onclick = () => {
            document.querySelectorAll('.calendar-day.selected').forEach(d => {
                d.classList.remove('selected');
            });
            div.classList.add('selected');
            pickedDate = dateString;
            
            const fullDate = new Date(year, monthNum, day).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            document.getElementById('selectedDateDisplay').textContent = fullDate;
        };
        
        days.appendChild(div);
    }
    
    // Next month (grayed out)
    const totalCells = days.children.length - 7;
    const remaining = 42 - totalCells;
    for (let i = 1; i <= remaining; i++) {
        const div = document.createElement('div');
        div.className = 'calendar-day other-month';
        div.textContent = i;
        days.appendChild(div);
    }
}

// Show Tasks
function showTasks() {
    // Filter tasks
    let filtered = tasks;
    if (filter === 'active') {
        filtered = tasks.filter(t => !t.done);
    } else if (filter === 'completed') {
        filtered = tasks.filter(t => t.done);
    }
    
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    
    // Empty state
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state">No tasks to show</div>';
    }
    
    // Show each task
    filtered.forEach(task => {
        const item = document.createElement('li');
        item.className = 'task-item';
        if (task.done) item.className += ' completed';
        
        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;
        checkbox.onchange = () => toggleTask(task.id);
        item.appendChild(checkbox);
        
        // Edit mode
        if (editing === task.id) {
            const input = document.createElement('input');
            input.type = 'text';
            input.id = 'edit-' + task.id;
            input.className = 'edit-input';
            input.value = task.text;
            item.appendChild(input);
            
            // Focus the input so you can type immediately
            setTimeout(() => {
                input.focus();
                input.select();
            }, 0);
            
            const save = document.createElement('button');
            save.className = 'save-btn';
            save.textContent = 'Save';
            save.onclick = () => saveTask(task.id);
            item.appendChild(save);
            
            const cancel = document.createElement('button');
            cancel.className = 'cancel-btn';
            cancel.textContent = 'Cancel';
            cancel.onclick = cancelTask;
            item.appendChild(cancel);
        } 
        // Normal mode
        else {
            const text = document.createElement('span');
            text.className = 'task-text';
            text.textContent = task.text;
            item.appendChild(text);
            
            const actions = document.createElement('div');
            actions.className = 'task-actions';
            
            const edit = document.createElement('button');
            edit.className = 'edit-btn';
            edit.textContent = 'Edit';
            edit.onclick = () => editTask(task.id);
            actions.appendChild(edit);
            
            const del = document.createElement('button');
            del.className = 'delete-btn';
            del.textContent = 'Delete';
            del.onclick = () => removeTask(task.id);
            actions.appendChild(del);
            
            item.appendChild(actions);
        }
        
        list.appendChild(item);
    });
    
    // Update counter
    const active = tasks.filter(t => !t.done).length;
    const word = active === 1 ? 'task' : 'tasks';
    document.getElementById('taskStats').textContent = `${active} ${word} remaining`;
}