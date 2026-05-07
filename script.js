document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const activeList = document.getElementById('activeList');
    const completedList = document.getElementById('completedList');
    const deleteBtn = document.getElementById('deleteSelectedBtn');

    loadData();

    function handleAddTask() {
        const val = taskInput.value.trim();
        if (val) {
            createTaskElement(val, false);
            taskInput.value = "";
            saveData();
            updateDeleteButtonState();
        }
    }

    addBtn.addEventListener('click', handleAddTask);
    taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleAddTask(); });

    // --- BUTTON STATE LOGIC ---
    function updateDeleteButtonState() {
        const checkedCount = document.querySelectorAll('.task-check:checked').length;
        if (checkedCount > 0) {
            deleteBtn.classList.add('active-delete');
        } else {
            deleteBtn.classList.remove('active-delete');
        }
    }

    deleteBtn.addEventListener('click', () => {
        const selected = document.querySelectorAll('.task-check:checked');
        if (selected.length > 0 && confirm(`Delete ${selected.length} items?`)) {
            selected.forEach(cb => cb.closest('li').remove());
            saveData();
            updateDeleteButtonState();
        }
    });

    function createTaskElement(text, isCompleted) {
        const li = document.createElement('li');
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-check';
        // Listen for checkbox changes
        checkbox.addEventListener('change', updateDeleteButtonState);

        const span = document.createElement('span');
        span.className = 'task-text';
        span.innerText = text;

        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.innerText = 'EDIT';

        const statusBtn = document.createElement('button');
        statusBtn.className = 'status-btn';
        statusBtn.innerText = isCompleted ? 'REUSE' : 'DONE';

        editBtn.onclick = () => {
            if (li.classList.contains('editing')) {
                const input = li.querySelector('.edit-input');
                span.innerText = input.value;
                li.classList.remove('editing');
                editBtn.innerText = 'EDIT';
                saveData();
            } else {
                li.classList.add('editing');
                const currentText = span.innerText;
                span.innerHTML = `<input type="text" class="edit-input" value="${currentText}">`;
                editBtn.innerText = 'SAVE';
                const inputField = li.querySelector('.edit-input');
                inputField.focus();
                inputField.onkeypress = (e) => { if(e.key === 'Enter') editBtn.click(); };
            }
        };

        statusBtn.onclick = () => {
            const destination = li.parentElement.id === 'activeList' ? completedList : activeList;
            statusBtn.innerText = li.parentElement.id === 'activeList' ? 'REUSE' : 'DONE';
            destination.appendChild(li);
            saveData();
        };

        li.append(checkbox, span, editBtn, statusBtn);
        (isCompleted ? completedList : activeList).appendChild(li);
    }

    function saveData() {
        const tasks = [];
        document.querySelectorAll('li').forEach(li => {
            tasks.push({
                text: li.querySelector('.task-text').innerText,
                completed: li.parentElement.id === 'completedList'
            });
        });
        localStorage.setItem("proManagerDataV3", JSON.stringify(tasks));
    }

    function loadData() {
        const saved = localStorage.getItem("proManagerDataV3");
        if (saved) JSON.parse(saved).forEach(t => createTaskElement(t.text, t.completed));
    }
});