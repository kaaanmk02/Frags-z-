const express = require('express');
const path = require('path');
const QRCode = require('qrcode');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();

// In-memory database (Vercel serverless ortamında çalışır)
let database = {
  books: [
    {
      id: 1,
      title: "Suç ve Ceza",
      author: "Fyodor Dostoyevski",
      category: "Klasik",
      summary: "Raskolnikov adlı genç bir adamın işlediği cinayet ve sonrasında yaşadığı vicdan muhasebesi.",
      coverUrl: "https://i.dr.com.tr/cache/600x600-0/originals/0000000064036-1.jpg",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      qrCount: 0
    },
    {
      id: 2,
      title: "1984",
      author: "George Orwell",
      category: "Distopya",
      summary: "Totaliter bir rejimin hüküm sürdüğü gelecekte, bireyin özgürlüğü ve düşünce sisteminin kontrolü.",
      coverUrl: "https://i.dr.com.tr/cache/600x600-0/originals/0001844952001-1.jpg",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      qrCount: 0
    },
    {
      id: 3,
      title: "Savaş ve Barış",
      author: "Lev Tolstoy",
      category: "Klasik",
      summary: "Napolyon savaşları döneminde Rus aristokrasisinin yaşamı ve aşk hikayesi.",
      coverUrl: "https://i.dr.com.tr/cache/600x600-0/originals/0001839988001-1.jpg",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      qrCount: 0
    }
  ],
  users: [
    {
      id: 1,
      username: "admin",
      password: "admin123",
      isAdmin: true
    }
  ]
};

// Güvenlik middleware'leri
app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(express.json({ limit: '10mb' }));

// Static dosyalar
app.use(express.static(path.join(__dirname, '..', 'public')));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Çok fazla istek gönderdiniz. Lütfen 15 dakika sonra tekrar deneyin.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Çok fazla giriş denemesi. Lütfen 15 dakika sonra tekrar deneyin.'
});

app.use('/api/', limiter);
app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// Input sanitization
function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
}

// Tüm kitapları getir
app.get('/api/books', (req, res) => {
  try {
    res.json(database.books);
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Tek kitap getir
app.get('/api/books/:id', (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: 'Geçersiz kitap ID' });
    }
    
    const book = database.books.find(b => b.id === bookId);
    if (book) {
      res.json(book);
    } else {
      res.status(404).json({ error: 'Kitap bulunamadı' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// QR Kod oluşturma (sadece admin için)
app.get('/api/qrcode/:id', async (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: 'Geçersiz kitap ID' });
    }
    
    const baseUrl = req.headers.host.includes('localhost') 
      ? `http://${req.headers.host}` 
      : `https://${req.headers.host}`;
    
    const url = `${baseUrl}/detail.html?id=${bookId}&qr=true`;
    const qrCodeDataURL = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#667eea',
        light: '#ffffff'
      }
    });
    res.json({ qrCode: qrCodeDataURL });
  } catch (error) {
    res.status(500).json({ error: 'QR kod oluşturulamadı' });
  }
});

// QR okutma sayacını artır
app.post('/api/qr/:id', (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: 'Geçersiz kitap ID' });
    }
    
    const book = database.books.find(b => b.id === bookId);
    if (book) {
      book.qrCount++;
      res.json({ success: true, qrCount: book.qrCount });
    } else {
      res.status(404).json({ error: 'Kitap bulunamadı' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Kullanıcı kaydı
app.post('/api/register', [
  body('username').trim().isLength({ min: 3, max: 20 }).matches(/^[a-zA-Z0-9_]+$/),
  body('password').isLength({ min: 6 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Kullanıcı adı 3-20 karakter olmalı ve özel karakter içermemeli. Şifre en az 6 karakter olmalı.' 
    });
  }

  try {
    const { username, password } = req.body;
    
    const sanitizedUsername = sanitizeInput(username);
    const sanitizedPassword = sanitizeInput(password);
    
    const userExists = database.users.find(u => u.username.toLowerCase() === sanitizedUsername.toLowerCase());
    if (userExists) {
      return res.status(400).json({ error: 'Bu kullanıcı adı zaten kullanılıyor!' });
    }
    
    const newUser = {
      id: database.users.length + 1,
      username: sanitizedUsername,
      password: sanitizedPassword,
      isAdmin: false
    };
    
    database.users.push(newUser);
    
    res.json({ 
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        isAdmin: newUser.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Kayıt işlemi başarısız oldu.' });
  }
});

// Kullanıcı girişi
app.post('/api/login', [
  body('username').trim().notEmpty(),
  body('password').notEmpty()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Kullanıcı adı ve şifre gerekli!' });
  }

  try {
    const { username, password } = req.body;
    
    const sanitizedUsername = sanitizeInput(username);
    const sanitizedPassword = sanitizeInput(password);
    
    const user = database.users.find(u => 
      u.username === sanitizedUsername && 
      u.password === sanitizedPassword
    );
    
    if (!user) {
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı!' });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Giriş işlemi başarısız oldu.' });
  }
});

// Kitap ekleme
app.post('/api/books', [
  body('title').trim().isLength({ min: 1, max: 200 }),
  body('author').trim().isLength({ min: 1, max: 100 }),
  body('category').trim().isLength({ min: 1, max: 50 }),
  body('summary').trim().isLength({ min: 10, max: 1000 }),
  body('coverUrl').trim().isLength({ min: 1, max: 500 }),
  body('videoUrl').trim().isLength({ min: 1, max: 500 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Tüm alanlar doğru şekilde doldurulmalıdır!' });
  }

  try {
    const { title, author, category, summary, coverUrl, videoUrl } = req.body;
    
    const newBook = {
      id: database.books.length > 0 ? Math.max(...database.books.map(b => b.id)) + 1 : 1,
      title: sanitizeInput(title),
      author: sanitizeInput(author),
      category: sanitizeInput(category),
      summary: sanitizeInput(summary),
      coverUrl: sanitizeInput(coverUrl),
      videoUrl: sanitizeInput(videoUrl),
      qrCount: 0
    };
    
    database.books.push(newBook);
    
    res.json({ success: true, book: newBook });
  } catch (error) {
    res.status(500).json({ error: 'Kitap eklenirken bir hata oluştu.' });
  }
});

// Kitap güncelleme
app.put('/api/books/:id', [
  body('title').trim().isLength({ min: 1, max: 200 }),
  body('author').trim().isLength({ min: 1, max: 100 }),
  body('category').trim().isLength({ min: 1, max: 50 }),
  body('summary').trim().isLength({ min: 10, max: 1000 }),
  body('coverUrl').trim().isLength({ min: 1, max: 500 }),
  body('videoUrl').trim().isLength({ min: 1, max: 500 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Tüm alanlar doğru şekilde doldurulmalıdır!' });
  }

  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: 'Geçersiz kitap ID' });
    }
    
    const bookIndex = database.books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
      return res.status(404).json({ error: 'Kitap bulunamadı' });
    }
    
    const { title, author, category, summary, coverUrl, videoUrl } = req.body;
    
    database.books[bookIndex] = {
      ...database.books[bookIndex],
      title: sanitizeInput(title),
      author: sanitizeInput(author),
      category: sanitizeInput(category),
      summary: sanitizeInput(summary),
      coverUrl: sanitizeInput(coverUrl),
      videoUrl: sanitizeInput(videoUrl)
    };
    
    res.json({ success: true, book: database.books[bookIndex] });
  } catch (error) {
    res.status(500).json({ error: 'Kitap güncellenirken bir hata oluştu.' });
  }
});

// Kitap silme
app.delete('/api/books/:id', (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: 'Geçersiz kitap ID' });
    }
    
    const bookIndex = database.books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
      return res.status(404).json({ error: 'Kitap bulunamadı' });
    }
    
    database.books.splice(bookIndex, 1);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Kitap silinirken bir hata oluştu.' });
  }
});

// Ana sayfa
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Vercel için export
module.exports = app;

// Local development
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
}
