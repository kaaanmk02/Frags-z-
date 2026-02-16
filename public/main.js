let allBooks = [];
let currentFilter = 'Tümü';
let currentUser = JSON.parse(localStorage.getItem('currentUser'));

// Sayfa yüklendiğinde
window.addEventListener('DOMContentLoaded', () => {
    updateNavButtons();
    loadBooks();
});

function updateNavButtons() {
    const navButtons = document.getElementById('navButtons');
    if (currentUser) {
        navButtons.innerHTML = `
            <span style="color: var(--primary); margin-right: 1rem;">👤 ${escapeHtml(currentUser.username)}</span>
            ${currentUser.isAdmin ? '<button onclick="goToAdmin()" class="btn-secondary">⚙️ Admin Paneli</button>' : ''}
            <button onclick="logout()" class="btn-primary">Çıkış</button>
        `;
    } else {
        navButtons.innerHTML = `
            <button onclick="showLoginModal()" class="btn-secondary">Giriş Yap</button>
            <button onclick="showRegisterModal()" class="btn-primary">Kayıt Ol</button>
        `;
    }
}

function goToAdmin() {
    window.location.href = 'admin.html';
}

function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        updateNavButtons();
        alert('Başarıyla çıkış yapıldı!');
    }
}

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showRegisterModal() {
    document.getElementById('registerModal').style.display = 'block';
}

function closeRegisterModal() {
    document.getElementById('registerModal').style.display = 'none';
}

async function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            closeLoginModal();
            updateNavButtons();
            alert(`Hoş geldin, ${currentUser.username}!`);
        } else {
            alert(data.error || 'Giriş başarısız!');
        }
    } catch (error) {
        alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

async function register(event) {
    event.preventDefault();
    
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            closeRegisterModal();
            updateNavButtons();
            alert('Kayıt başarılı! Hoş geldin!');
        } else {
            alert(data.error || 'Kayıt başarısız!');
        }
    } catch (error) {
        alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

async function loadBooks() {
    try {
        const response = await fetch('/api/books');
        allBooks = await response.json();
        displayBooks(allBooks);
    } catch (error) {
        console.error('Kitaplar yüklenirken hata oluştu:', error);
    }
}

function displayBooks(books) {
    const grid = document.getElementById('booksGrid');
    
    if (books.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: var(--text-light); grid-column: 1/-1;">Henüz kitap eklenmemiş.</p>';
        return;
    }
    
    grid.innerHTML = books.map(book => `
        <div class="book-card">
            <div class="book-cover">
                <img src="${escapeHtml(book.coverUrl)}" alt="${escapeHtml(book.title)}" onerror="this.src='https://via.placeholder.com/300x450?text=Resim+Yok'">
            </div>
            <div class="book-info">
                <h3>${escapeHtml(book.title)}</h3>
                <p class="author">${escapeHtml(book.author)}</p>
                <span class="category">${escapeHtml(book.category)}</span>
                <button onclick="viewDetails(${book.id})" class="btn-view">Detayları Gör</button>
            </div>
        </div>
    `).join('');
}

function filterBooks(category) {
    currentFilter = category;
    
    // Tab aktifliğini güncelle
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Filtreleme
    let filtered = allBooks;
    if (category !== 'Tümü') {
        filtered = allBooks.filter(book => book.category === category);
    }
    
    // Arama inputu varsa ona göre de filtrele
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(book => 
            book.title.toLowerCase().includes(searchTerm) || 
            book.author.toLowerCase().includes(searchTerm)
        );
    }
    
    displayBooks(filtered);
}

function searchBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    let filtered = allBooks;
    
    // Kategori filtresini uygula
    if (currentFilter !== 'Tümü') {
        filtered = filtered.filter(book => book.category === currentFilter);
    }
    
    // Arama filtresini uygula
    if (searchTerm) {
        filtered = filtered.filter(book => 
            book.title.toLowerCase().includes(searchTerm) || 
            book.author.toLowerCase().includes(searchTerm)
        );
    }
    
    displayBooks(filtered);
}

function viewDetails(id) {
    window.location.href = `detail.html?id=${id}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Modal dışına tıklayınca kapat
window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    
    if (event.target == loginModal) {
        closeLoginModal();
    }
    if (event.target == registerModal) {
        closeRegisterModal();
    }
}
