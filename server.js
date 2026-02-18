const express = require('express');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const multer = require('multer');

const app = express();

/* 🔥 Render için zorunlu */
const PORT = process.env.PORT || 3000;

/* 🔥 Production URL algılama */
const BASE_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;

/* ---------------- Multer ---------------- */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg|bmp|tiff/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Sadece resim dosyaları yüklenebilir!'));
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

/* ---------------- Middleware ---------------- */

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api/', limiter);

/* ---------------- Database ---------------- */

function readDB() {
  try {
    return JSON.parse(fs.readFileSync('database.json', 'utf8'));
  } catch (error) {
    return { books: [], users: [] };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync('database.json', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(error);
  }
}

/* ---------------- API ---------------- */

app.get('/api/books', (req, res) => {
  const db = readDB();
  res.json(db.books);
});

app.get('/api/books/:id', (req, res) => {
  const db = readDB();
  const book = db.books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ error: 'Kitap bulunamadı' });
  res.json(book);
});

/* 🔥 QR CODE - Production uyumlu */
app.get('/api/qrcode/:id', async (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    const url = `${BASE_URL}/detail.html?id=${bookId}&qr=true`;

    const qr = await QRCode.toDataURL(url, { width: 300 });

    res.json({ qrCode: qr });

  } catch (err) {
    res.status(500).json({ error: 'QR oluşturulamadı' });
  }
});

/* QR sayacı */
app.post('/api/qr/:id', (req, res) => {
  const db = readDB();
  const book = db.books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ error: 'Kitap bulunamadı' });

  book.qrCount++;
  writeDB(db);

  res.json({ success: true, qrCount: book.qrCount });
});

/* ---------------- Render Listen ---------------- */

app.listen(PORT, () => {
  console.log(`✅ Server Render üzerinde çalışıyor: ${PORT}`);
});
