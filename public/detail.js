let currentUser = JSON.parse(localStorage.getItem('currentUser'));

window.addEventListener('DOMContentLoaded', () => {
    updateNavButtons();
    loadBookDetails();
});

function updateNavButtons() {
    const navButtons = document.getElementById('navButtons');
    const backButton = '<button onclick="window.location.href=\'index.html\'" class="btn-secondary">← Ana Sayfa</button>';
    
    if (currentUser) {
        navButtons.innerHTML = `
            ${backButton}
            <span style="color: var(--primary); margin-left: 1rem;">👤 ${escapeHtml(currentUser.username)}</span>
            ${currentUser.isAdmin ? '<button onclick="window.location.href=\'admin.html\'" class="btn-secondary">⚙️ Admin</button>' : ''}
            <button onclick="logout()" class="btn-primary">Çıkış</button>
        `;
    } else {
        navButtons.innerHTML = backButton;
    }
}

function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        window.location.href = 'index.html';
    }
}

async function loadBookDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');
    const fromQR = urlParams.get('qr') === 'true';
    
    if (!bookId) {
        window.location.href = 'index.html';
        return;
    }
    
    try {
        const response = await fetch(`/api/books/${bookId}`);
        const book = await response.json();
        
        if (response.ok) {
            displayBookDetails(book);
        } else {
            document.getElementById('detailContainer').innerHTML = '<p style="text-align: center; color: var(--danger);">Kitap bulunamadı.</p>';
        }
    } catch (error) {
        document.getElementById('detailContainer').innerHTML = '<p style="text-align: center; color: var(--danger);">Bir hata oluştu.</p>';
    }
}

function displayBookDetails(book) {
    const container = document.getElementById('detailContainer');
    
    // Video URL'yi embed formatına çevir
    let videoEmbedUrl = book.videoUrl;
    if (book.videoUrl.includes('youtube.com/watch')) {
        const videoId = new URL(book.videoUrl).searchParams.get('v');
        videoEmbedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (book.videoUrl.includes('youtu.be/')) {
        const videoId = book.videoUrl.split('youtu.be/')[1].split('?')[0];
        videoEmbedUrl = `https://www.youtube.com/embed/${videoId}`;
    }
    
    container.innerHTML = `
        <div class="detail-grid">
            <div class="detail-cover">
                <img src="${escapeHtml(book.coverUrl)}" alt="${escapeHtml(book.title)}" onerror="this.src='https://via.placeholder.com/400x600?text=Resim+Yok'">
            </div>
            <div class="detail-info">
                <h1>${escapeHtml(book.title)}</h1>
                <p class="detail-author">Yazar: ${escapeHtml(book.author)}</p>
                <span class="category">${escapeHtml(book.category)}</span>
                <div class="detail-summary">
                    <h3>Özet</h3>
                    <p>${escapeHtml(book.summary)}</p>
                </div>
            </div>
        </div>
        
        <div class="video-container">
            <h2>📺 Kitap Fragmanı</h2>
            <div class="video-wrapper">
                <iframe 
                    src="${escapeHtml(videoEmbedUrl)}" 
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen>
                </iframe>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
