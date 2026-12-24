let todos = [];
let currentFilter = 'all';
let currentCategoryFilter = 'all';
let editingId = null;

const categoryColors = {
    'acil': '#ff6b6b',
    'iş': '#339af0',
    'kişisel': '#51cf66',
    'genel': '#6c757d'
};

const categoryPriority = {
    'acil': 1,
    'iş': 2,
    'kişisel': 3,
    'genel': 4
};

// LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
        // Eski verileri yeni formata dönüştür (description alanı ekle)
        todos.forEach(todo => {
            if (!todo.hasOwnProperty('description')) {
                todo.description = '';
            }
        });
        renderTodos();
    }
}

function sortTodos(todoList) {
    return todoList.sort((a, b) => {
        const priorityDiff = categoryPriority[a.category] - categoryPriority[b.category];
        if (priorityDiff !== 0) return priorityDiff;
        return a.text.toLowerCase().localeCompare(b.text.toLowerCase(), 'tr');
    });
}

// CRUD İşlemleri
function addTodo() {
    const input = document.getElementById('todo-input');
    const category = document.getElementById('category-select').value;
    const text = input.value.trim();
    const btn = document.querySelector('.btn-primary');
    
    if (!text) {
        showAlert('Lütfen boş bırakmadığınızdan emin olun!', 'warning');
        return;
    }
    
    const isDuplicate = todos.some(t => 
        t.text.toLowerCase() === text.toLowerCase() && 
        t.category === category
    );
    
    if (isDuplicate && !editingId) {
        showAlert('Bu görev zaten bu kategoride mevcut!', 'danger');
        return;
    }

    if (editingId) {
        const todo = todos.find(t => t.id === editingId);
        if (todo) {
            todo.text = text;
            todo.category = category;
            showAlert('Görev başarıyla güncellendi!', 'info');
        }
        
        editingId = null;
        btn.textContent = 'Ekle';
        input.value = '';
    } else {
        todos.push({
            id: Date.now(),
            text: text,
            category: category,
            completed: false,
            description: '', // YENİ: Açıklama alanı
            createdAt: new Date().toLocaleString('tr-TR')
        });
        showAlert('Yeni görev başarıyla eklendi!', 'success');
        input.value = '';
    }

    todos = sortTodos(todos);
    renderTodos();
    saveToLocalStorage();
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    
    if (editingId === id) {
        cancelEdit();
    }
    
    renderTodos();
    saveToLocalStorage();
    showAlert('Görev silindi!', 'danger');
}

// CHECKBOX İLE TAMAMLAMA (YENİ)
function toggleTodoCheckbox(id, event) {
    event.stopPropagation(); // Modal açılmasını engelle
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
        saveToLocalStorage();
        
        if (todo.completed) {
            showAlert('✅ Görev tamamlandı!', 'success');
        } else {
            showAlert('🔄 Görev aktif yapıldı!', 'info');
        }
    }
}

// MODAL İŞLEMLERİ (YENİ)
function openTodoModal(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    document.getElementById('modal-todo-id').value = id;
    document.getElementById('modal-todo-text').value = todo.text;
    document.getElementById('modal-todo-category').value = todo.category;
    document.getElementById('modal-todo-description').value = todo.description || '';
    document.getElementById('modal-todo-created').textContent = todo.createdAt;
    
    const statusDiv = document.getElementById('modal-todo-status');
    if (todo.completed) {
        statusDiv.textContent = '✅ Tamamlandı';
        statusDiv.classList.add('completed');
    } else {
        statusDiv.textContent = '🔄 Aktif';
        statusDiv.classList.remove('completed');
    }
    
    document.getElementById('todo-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('todo-modal').style.display = 'none';
}

function saveModalTodo() {
    const id = parseInt(document.getElementById('modal-todo-id').value);
    const text = document.getElementById('modal-todo-text').value.trim();
    const category = document.getElementById('modal-todo-category').value;
    const description = document.getElementById('modal-todo-description').value;
    
    if (!text) {
        showAlert('Görev metni boş olamaz!', 'warning');
        return;
    }
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = text;
        todo.category = category;
        todo.description = description;
        
        todos = sortTodos(todos);
        renderTodos();
        saveToLocalStorage();
        showAlert('Görev detayları kaydedildi!', 'success');
        closeModal();
    }
}

function deleteModalTodo() {
    const id = parseInt(document.getElementById('modal-todo-id').value);
    
    if (confirm('Bu görevi silmek istediğinize emin misiniz?')) {
        deleteTodo(id);
        closeModal();
    }
}

// ESKİ toggleTodo fonksiyonu kaldırıldı, yerine checkbox kullanılıyor

function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const input = document.getElementById('todo-input');
    const categorySelect = document.getElementById('category-select');
    const btn = document.querySelector('.btn-primary');
    
    input.value = todo.text;
    categorySelect.value = todo.category;
    btn.textContent = 'Güncelle';
    editingId = id;
    input.focus();
    
    showAlert('Görevi düzenliyorsunuz...', 'info');
}

function cancelEdit() {
    const input = document.getElementById('todo-input');
    const btn = document.querySelector('.btn-primary');
    
    editingId = null;
    btn.textContent = 'Ekle';
    input.value = '';
}

function clearCompleted() {
    const count = todos.filter(t => t.completed).length;
    if (!count) {
        showAlert('Silinecek tamamlanan görev bulunamadı!', 'warning');
        return;
    }
    
    todos = todos.filter(t => !t.completed);
    renderTodos();
    saveToLocalStorage();
    showAlert(`${count} tamamlanan görev silindi!`, 'secondary');
}

function clearAll() {
    if (!todos.length) {
        showAlert('Silinecek görev bulunamadı!', 'warning');
        return;
    }
    
    if (confirm('Tüm görevleri silmek istediğinize emin misiniz?')) {
        todos = [];
        cancelEdit();
        renderTodos();
        saveToLocalStorage();
        showAlert('Tüm görevler silindi!', 'dark');
    }
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(filter === 'all' ? 'tümü' : filter)) {
            btn.classList.add('active');
        }
    });
    renderTodos();
}

function setCategoryFilter(category) {
    currentCategoryFilter = category;
    
    const select = document.getElementById('category-filter-select');
    if (select) {
        select.value = category;
    }
    
    renderTodos();
}

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderTodos(e.target.value);
        });
    }
}

function renderTodos(searchTerm = '') {
    const list = document.getElementById('todo-list');
    let filtered = [...todos];

    if (currentFilter === 'active') filtered = filtered.filter(t => !t.completed);
    if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);

    if (currentCategoryFilter !== 'all') {
        if (currentCategoryFilter.startsWith('exclude_')) {
            const excludedCategory = currentCategoryFilter.replace('exclude_', '');
            filtered = filtered.filter(t => t.category !== excludedCategory);
        } else {
            filtered = filtered.filter(t => t.category === currentCategoryFilter);
        }
    }

    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.text.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    filtered = sortTodos(filtered);

    if (!filtered.length) {
        list.innerHTML = '<div class="empty-state">Görev bulunamadı 📭</div>';
    } else {
        // YENİ: Checkbox + tıklama ile modal yapısı
        list.innerHTML = filtered.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}">
                <!-- CHECKBOX (Tıklama durumu değiştir) -->
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                     onclick="toggleTodoCheckbox(${todo.id}, event)"></div>
                
                <span class="category-badge" style="background: ${categoryColors[todo.category]}">
                    ${todo.category}
                </span>
                
                <!-- METİN (Tıklama modal aç) -->
                <div style="flex: 1;" onclick="openTodoModal(${todo.id})">
                    <div class="todo-text">${escapeHtml(todo.text)}</div>
                    <div class="todo-date">${todo.createdAt}</div>
                </div>
                
                <div class="todo-actions">
                    <button class="icon-btn edit-btn" onclick="event.stopPropagation(); editTodo(${todo.id})">✏️</button>
                    <button class="icon-btn delete-btn" onclick="event.stopPropagation(); deleteTodo(${todo.id})">🗑️</button>
                </div>
            </li>
        `).join('');
    }

    updateStats();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const remaining = total - completed;
    
    document.getElementById('total-count').textContent = total;
    document.getElementById('completed-count').textContent = completed;
    document.getElementById('remaining-count').textContent = remaining;
}

function exportTodos() {
    try {
        if (todos.length === 0) {
            showAlert('Dışa aktarılacak görev bulunmuyor!', 'warning');
            return;
        }
        
        const dataStr = JSON.stringify(todos, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `todos-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        showAlert('Görevler başarıyla dışa aktarıldı!', 'success');
    } catch (err) {
        showAlert('Dışa aktarma sırasında hata oluştu!', 'danger');
        console.error(err);
    }
}

function importTodos(file) {
    if (!file) {
        showAlert('Dosya seçilmedi!', 'warning');
        return;
    }
    
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        showAlert('Lütfen geçerli bir JSON dosyası seçin!', 'danger');
        return;
    }

    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            
            if (!Array.isArray(imported)) {
                showAlert('Geçersiz dosya formatı!', 'danger');
                return;
            }

            const validTodos = imported.filter(item => 
                item && typeof item === 'object' && 
                item.id && 
                item.text && 
                typeof item.completed === 'boolean'
            );

            if (validTodos.length === 0) {
                showAlert('Dosyada geçerli görev bulunamadı!', 'warning');
                return;
            }

            // Yeni format için description alanı ekle
            validTodos.forEach(todo => {
                if (!todo.hasOwnProperty('description')) {
                    todo.description = '';
                }
            });

            const existingIds = new Set(todos.map(t => t.id));
            const newTodos = validTodos.filter(t => !existingIds.has(t.id));
            
            todos = [...todos, ...newTodos];
            todos = sortTodos(todos);
            renderTodos();
            saveToLocalStorage();
            
            showAlert(`${newTodos.length} görev başarıyla içe aktarıldı!`, 'success');
            
        } catch (err) {
            showAlert('Dosya okunamadı! JSON formatını kontrol edin.', 'danger');
            console.error(err);
        }
    };
    
    reader.onerror = function() {
        showAlert('Dosya okuma hatası oluştu!', 'danger');
    };
    
    reader.readAsText(file);
}

function showAlert(message, type = 'info') {
    const container = document.getElementById('alert-container');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.setAttribute('role', 'alert');
    alert.textContent = message;
    
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateX(100px)';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function setupEventListeners() {
    const input = document.getElementById('todo-input');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });
    }
    
    const fileInput = document.getElementById('import-file');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                importTodos(file);
            }
            this.value = '';
        });
    }
    
    const categoryFilter = document.getElementById('category-filter-select');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            setCategoryFilter(e.target.value);
        });
    }
    
    // MODAL KAPATMA (YENİ)
    window.onclick = function(event) {
        const modal = document.getElementById('todo-modal');
        if (event.target === modal) {
            closeModal();
        }
    };
    
    // ESC tuşu ile modal kapatma (YENİ)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

window.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    setupSearch();
    setupEventListeners();
});