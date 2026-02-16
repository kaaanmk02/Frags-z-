# Fragsöz - Kitap Fragman Platformu

Modern ve güvenli bir kitap fragman paylaşım platformu. Kullanıcılar kitapları keşfedebilir, fragmanlarını izleyebilir ve admin paneli üzerinden yeni kitaplar ekleyebilir.

## 🚀 Özellikler

- ✅ Kullanıcı kayıt ve giriş sistemi
- ✅ Kitap arama ve filtreleme
- ✅ Video fragman izleme (YouTube entegrasyonu)
- ✅ Admin paneli (kitap ekleme, düzenleme, silme)
- ✅ QR kod oluşturma (sadece admin)
- ✅ Responsive tasarım
- ✅ Güvenlik özellikleri (rate limiting, input sanitization)

## 📦 Vercel'e Deploy Etme

### 1. GitHub'a Yükleme

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADINIZ/fragsoz.git
git push -u origin main
```

### 2. Vercel'de Deploy

1. [Vercel](https://vercel.com)'e giriş yapın
2. "Import Project" butonuna tıklayın
3. GitHub reponuzu seçin
4. Deploy butonuna tıklayın

Vercel otomatik olarak:
- Node.js projesini algılayacak
- Gerekli paketleri yükleyecek
- Serverless fonksiyon olarak deploy edecek

### 3. Vercel CLI ile Deploy (Alternatif)

```bash
# Vercel CLI kurulumu
npm i -g vercel

# Deploy
vercel

# Production deploy
vercel --prod
```

## 🔐 Varsayılan Admin Hesabı

```
Kullanıcı Adı: admin
Şifre: admin123
```

**ÖNEMLİ:** İlk girişten sonra admin şifresini değiştirmeniz önerilir.

## 🛠️ Lokal Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm start

# Tarayıcıda aç
http://localhost:3000
```

## 📁 Proje Yapısı

```
fragsoz/
├── api/
│   └── index.js          # Serverless API fonksiyonu
├── public/
│   ├── index.html        # Ana sayfa
│   ├── detail.html       # Kitap detay sayfası
│   ├── admin.html        # Admin paneli
│   ├── main.js          # Ana sayfa JavaScript
│   ├── detail.js        # Detay sayfası JavaScript
│   ├── admin.js         # Admin paneli JavaScript
│   └── styles.css       # Tüm stiller
├── package.json
├── vercel.json          # Vercel yapılandırma
└── README.md
```

## 🔒 Güvenlik Özellikleri

- Rate limiting (DDoS koruması)
- Helmet.js güvenlik başlıkları
- Input validasyonu ve sanitizasyon
- XSS koruması
- Güvenli şifre politikaları

## 🎨 Yapılan İyileştirmeler

- ❌ QR kod gösterimi kullanıcılardan kaldırıldı (sadece admin)
- ✅ Admin paneline kitap düzenleme özelliği eklendi
- ✅ Admin hesabı için sağ üstte buton eklendi
- ✅ Modern gradient tasarım
- ✅ Responsive mobil uyumlu

## 📝 Notlar

- **Veritabanı:** Proje şu anda in-memory database kullanıyor (her deploy'da sıfırlanır)
- **Üretim için:** MongoDB, PostgreSQL veya başka bir veritabanı entegre edilmeli
- **Dosya Yükleme:** Vercel serverless ortamında dosya yükleme kısıtlıdır, Cloudinary veya AWS S3 önerilir

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 💡 Destek

Sorularınız için:
- Issue açın
- Pull Request gönderin
- Feedback verin
