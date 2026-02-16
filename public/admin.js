let currentUser = JSON.parse(localStorage.getItem('currentUser'));
let currentQRBook = null;
let editingBookId = null;

function checkAdminAuth() {
    if (!currentUser || !currentUser.isAdmin) {
        alert('Bu sayfaya erişim yetkiniz yok!');
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('welcomeText').textContent = `Hoş geldin, ${currentUser.username} (Admin)`;
    loadAdminBooks();
}

function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        window.location.href = 'index.html';
    }
}

function closeQRModal() {
    document.getElementById('qrModal').style.display = 'none';
}

async function showBookQR(bookId) {
    try {
        const response = await fetch(`/api/books/${bookId}`);
        const book = await response.json();
        currentQRBook = book;
        
        const qrResponse = await fetch(`/api/qrcode/${bookId}`);
        const qrData = await qrResponse.json();
        
        document.getElementById('qrBookTitle').textContent = `${book.title} - ${book.author}`;
        document.getElementById('qrCodeContainer').innerHTML = `<img src="${qrData.qrCode}" alt="QR Code">`;
        document.getElementById('qrModal').style.display = 'block';
    } catch (error) {
        alert('QR kod oluşturulurken bir hata oluştu.');
    }
}

function downloadQR() {
    const img = document.querySelector('#qrCodeContainer img');
    const link = document.createElement('a');
    link.href = img.src;
    link.download = `${currentQRBook.title}-QR.png`;
    link.click();
}

async function saveBook() {
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const category = document.getElementById('category').value.trim();
    const summary = document.getElementById('summary').value.trim();
    const coverUrl = document.getElementById('coverUrl').value.trim();
    const videoUrl = document.getElementById('videoUrl').value.trim();
    
    if (!title || !author || !category || !summary || !coverUrl || !videoUrl) {
        alert('Lütfen tüm alanları doldurun!');
        return;
    }
    
    try {
        new URL(coverUrl);
    } catch (e) {
        alert('Lütfen geçerli bir resim URL\'si girin!');
        return;
    }
    
    try {
        new URL(videoUrl);
    } catch (e) {
        alert('Lütfen geçerli bir video URL\'si girin!');
        return;
    }
    
    const book = {
        title,
        author,
        category,
        summary,
        coverUrl,
        videoUrl
    };
    
    try {
        let response;
        if (editingBookId) {
            // Güncelleme
            response = await fetch(`/api/books/${editingBookId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(book)
            });
        } else {
            // Yeni ekleme
            response = await fetch('/api/books', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(book)
            });
        }
        
        if (response.ok) {
            clearForm();
            loadAdminBooks();
            alert(editingBookId ? 'Kitap başarıyla güncellendi!' : 'Kitap başarıyla eklendi!');
        } else {
            const error = await response.json();
            alert(error.error || 'İşlem sırasında bir hata oluştu!');
        }
    } catch (error) {
        alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

function clearForm() {
    document.getElementById('title').value = '';
    document.getElementById('author').value = '';
    document.getElementById('category').value = '';
    document.getElementById('summary').value = '';
    document.getElementById('coverUrl').value = '';
    document.getElementById('videoUrl').value = '';
    editingBookId = null;
    document.getElementById('editingBookId').value = '';
    document.getElementById('formTitle').textContent = '📖 Yeni Kitap Ekle';
    document.getElementById('submitBtn').textContent = 'Kitap Ekle';
    document.getElementById('cancelBtn').style.display = 'none';
}

function cancelEdit() {
    clearForm();
}

async function editBook(bookId) {
    try {
        const response = await fetch(`/api/books/${bookId}`);
        const book = await response.json();
        
        if (response.ok) {
            editingBookId = bookId;
            document.getElementById('editingBookId').value = bookId;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('category').value = book.category;
            document.getElementById('summary').value = book.summary;
            document.getElementById('coverUrl').value = book.coverUrl;
            document.getElementById('videoUrl').value = book.videoUrl;
            
            // Form başlığını güncelle
            document.getElementById('formTitle').textContent = '✏️ Kitap Düzenle';
            document.getElementById('submitBtn').textContent = 'Değişiklikleri Kaydet';
            document.getElementById('cancelBtn').style.display = 'inline-block';
            
            // Sayfanın en üstüne scroll
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            alert('Kitap bilgileri yüklenirken bir hata oluştu!');
        }
    } catch (error) {
        alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
}

async function loadAdminBooks() {
    try {
        const response = await fetch('/api/books');
        const books = await response.json();
        
        const list = document.getElementById('booksList');
        
        if (books.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 2rem;">Henüz kitap eklenmemiş.</p>';
            return;
        }
        
        list.innerHTML = books.map(book => `
            <div class="book-item">
                <div class="book-item-info">
                    <h4>${escapeHtml(book.title)} - ${escapeHtml(book.author)}</h4>
                    <p>Kategori: ${escapeHtml(book.category)} | QR Sayısı: ${book.qrCount}</p>
                </div>
                <div class="book-item-actions">
                    <button class="edit" onclick="editBook(${book.id})">✏️ Düzenle</button>
                    <button class="qr" onclick="showBookQR(${book.id})">📱 QR Kod</button>
                    <button class="delete" onclick="deleteBook(${book.id})">🗑️ Sil</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        alert('Kitaplar yüklenirken bir hata oluştu.');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function deleteBook(id) {
    if (confirm('Bu kitabı silmek istediğinizden emin misiniz?')) {
        try {
            const response = await fetch(`/api/books/${id}`, { method: 'DELETE' });
            
            if (response.ok) {
                // Eğer silinen kitap düzenleme modundaysa formu temizle
                if (editingBookId == id) {
                    clearForm();
                }
                loadAdminBooks();
                alert('Kitap silindi!');
            } else {
                alert('Kitap silinirken bir hata oluştu!');
            }
        } catch (error) {
            alert('Bir hata oluştu. Lütfen tekrar deneyin.');
        }
    }
}

window.onclick = function(event) {
    const qrModal = document.getElementById('qrModal');
    if (event.target == qrModal) {
        closeQRModal();
    }
}

checkAdminAuth();
