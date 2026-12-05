const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongo:27017/pengaduan';
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123';
const UPLOAD_DIR = '/app/uploads';

const KATEGORI = [
  'Jalan Rusak',
  'Sampah',
  'Lampu Jalan Mati',
  'Saluran Air Tersumbat',
  'Fasilitas Umum Rusak',
  'Lainnya'
];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

// Pengaturan upload foto
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('File harus berupa gambar'));
  }
});

// Skema data pengaduan
const pengaduanSchema = new mongoose.Schema(
  {
    nama: String,
    judul: String,
    kategori: { type: String, enum: KATEGORI, default: 'Lainnya' },
    lokasi: { type: String, required: true },
    deskripsi: { type: String, required: true },
    foto: String,
    status: {
      type: String,
      enum: ['Menunggu', 'Diproses', 'Selesai'],
      default: 'Menunggu'
    }
  },
  { timestamps: true }
);

const Pengaduan = mongoose.model('Pengaduan', pengaduanSchema);

// Cek kesehatan API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 });
});

// Login admin
app.post('/api/admin/login', (req, res) => {
  if (req.body && req.body.password === ADMIN_KEY) {
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Password admin salah' });
});

// Ambil semua pengaduan
app.get('/api/pengaduan', async (req, res) => {
  const data = await Pengaduan.find().sort({ createdAt: -1 });
  res.json(data);
});

// Kirim pengaduan baru (dengan foto)
app.post('/api/pengaduan', upload.single('foto'), async (req, res) => {
  const { nama, kategori, lokasi, deskripsi } = req.body;
  if (!nama || !lokasi || !deskripsi) {
    return res.status(400).json({ error: 'Nama, lokasi, dan deskripsi wajib diisi' });
  }
  const data = await Pengaduan.create({
    nama,
    kategori,
    lokasi,
    deskripsi,
    foto: req.file ? '/uploads/' + req.file.filename : null
  });
  res.status(201).json(data);
});

// Ubah status pengaduan (khusus admin)
app.patch('/api/pengaduan/:id/status', async (req, res) => {
  if (req.headers['x-admin-key'] !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Password admin salah' });
  }
  const data = await Pengaduan.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!data) return res.status(404).json({ error: 'Pengaduan tidak ditemukan' });
  res.json(data);
});

// Penanganan error
app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message });
});

// Koneksi ke MongoDB (coba ulang sampai berhasil)
async function connectDB() {
  while (true) {
    try {
      await mongoose.connect(MONGO_URL);
      console.log('Terhubung ke MongoDB');
      break;
    } catch (err) {
      console.log('Menunggu MongoDB...');
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

connectDB().then(() => {
  app.listen(PORT, () => console.log('API berjalan di port ' + PORT));
});
