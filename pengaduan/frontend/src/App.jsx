import { useEffect, useState } from 'react'

const KATEGORI = [
  'Jalan Rusak',
  'Sampah',
  'Lampu Jalan Mati',
  'Saluran Air Tersumbat',
  'Fasilitas Umum Rusak',
  'Lainnya'
]
const STATUS = ['Menunggu', 'Diproses', 'Selesai']
const KOSONG = { nama: '', kategori: KATEGORI[0], lokasi: '', deskripsi: '' }
const HALAMAN = ['daftar', 'lapor', 'admin']

function halamanDariHash() {
  const h = window.location.hash.replace('#', '')
  return HALAMAN.includes(h) ? h : 'daftar'
}

function Kartu({ p, admin, onUbah }) {
  return (
    <div className="aduan">
      <div className="aduan-atas">
        <span className="kategori">{p.kategori}</span>
        <span className={'badge ' + p.status}>{p.status}</span>
      </div>
      <p className="deskripsi">{p.deskripsi}</p>
      {p.foto && <img src={p.foto} alt={p.kategori} />}
      <div className="meta">
        <span>Pelapor: {p.nama || 'Tanpa nama'}</span>
        <span>Lokasi: {p.lokasi}</span>
        <span>{new Date(p.createdAt).toLocaleString('id-ID')}</span>
      </div>
      {admin && (
        <div className="aksi">
          <label>Ubah status</label>
          <select value={p.status} onChange={(e) => onUbah(p._id, e.target.value)}>
            {STATUS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [halaman, setHalaman] = useState(halamanDariHash())
  const [data, setData] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [filter, setFilter] = useState('Semua')

  const [form, setForm] = useState(KOSONG)
  const [foto, setFoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [pesan, setPesan] = useState(null)
  const [mengirim, setMengirim] = useState(false)

  const [kunci, setKunci] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [errorLogin, setErrorLogin] = useState('')

  const muat = async () => {
    try {
      const res = await fetch('/api/pengaduan')
      setData(await res.json())
    } catch (e) {
      setData([])
    }
    setMemuat(false)
  }

  useEffect(() => {
    muat()
    const onHash = () => setHalaman(halamanDariHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!foto) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(foto)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  const pindah = (h) => {
    window.location.hash = h
    setHalaman(h)
    if (h === 'daftar' || h === 'admin') muat()
  }

  const hitung = (s) => data.filter((d) => d.status === s).length
  const tampil = filter === 'Semua' ? data : data.filter((d) => d.status === filter)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const kirim = async (e) => {
    e.preventDefault()
    setMengirim(true)
    setPesan(null)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (foto) fd.append('foto', foto)
    try {
      const res = await fetch('/api/pengaduan', { method: 'POST', body: fd })
      const hasil = await res.json()
      if (res.ok) {
        setPesan({ tipe: 'ok', teks: 'Laporan berhasil dikirim. Terima kasih atas partisipasi Anda.' })
        setForm(KOSONG)
        setFoto(null)
        muat()
      } else {
        setPesan({ tipe: 'err', teks: hasil.error || 'Gagal mengirim laporan' })
      }
    } catch (err) {
      setPesan({ tipe: 'err', teks: 'Tidak dapat terhubung ke server' })
    }
    setMengirim(false)
  }

  const masuk = async (e) => {
    e.preventDefault()
    setErrorLogin('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      })
      if (res.ok) {
        setKunci(passwordInput)
        setPasswordInput('')
        muat()
      } else {
        setErrorLogin('Password admin salah')
      }
    } catch (err) {
      setErrorLogin('Tidak dapat terhubung ke server')
    }
  }

  const keluar = () => {
    setKunci('')
    pindah('daftar')
  }

  const ubahStatus = async (id, status) => {
    const res = await fetch('/api/pengaduan/' + id + '/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': kunci },
      body: JSON.stringify({ status })
    })
    if (res.ok) muat()
    else keluar()
  }

  const Ringkasan = () => (
    <div className="ringkasan">
      <div className="stat">
        <b>{data.length}</b>
        <span>Total</span>
      </div>
      {STATUS.map((s) => (
        <div className="stat" key={s}>
          <b>{hitung(s)}</b>
          <span>{s}</span>
        </div>
      ))}
    </div>
  )

  return (
    <div className="app">
      <header className="header">
        <div className="header-isi">
          <div className="brand" onClick={() => pindah('daftar')}>
            <div className="logo">L</div>
            <div>
              <h1>LAPAK</h1>
              <p>Layanan Aduan Publik dan Aspirasi Kawasan</p>
            </div>
          </div>
          <nav className="nav">
            <button className={halaman === 'daftar' ? 'aktif' : ''} onClick={() => pindah('daftar')}>
              Daftar Pengaduan
            </button>
            <button className={halaman === 'lapor' ? 'aktif' : ''} onClick={() => pindah('lapor')}>
              Lapor
            </button>
            <button className={halaman === 'admin' ? 'aktif' : ''} onClick={() => pindah('admin')}>
              Admin
            </button>
          </nav>
        </div>
      </header>

      <main className="konten">
        {halaman === 'daftar' && (
          <section>
            <h2>Daftar Pengaduan</h2>
            <p className="sub">Pantau laporan warga beserta status penanganannya.</p>
            <Ringkasan />
            <div className="filter">
              {['Semua', ...STATUS].map((s) => (
                <button key={s} className={filter === s ? 'aktif' : ''} onClick={() => setFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
            {memuat && <p className="kosong">Memuat data...</p>}
            {!memuat && tampil.length === 0 && <p className="kosong">Belum ada pengaduan.</p>}
            {tampil.map((p) => (
              <Kartu key={p._id} p={p} />
            ))}
          </section>
        )}

        {halaman === 'lapor' && (
          <section>
            <h2>Buat Laporan</h2>
            <p className="sub">Laporkan kerusakan fasilitas umum di lingkungan Anda.</p>
            <form onSubmit={kirim} className="panel">
              <label>Nama pelapor</label>
              <input name="nama" placeholder="Nama Anda" value={form.nama} onChange={ubah} required />

              <label>Kategori kerusakan</label>
              <select name="kategori" value={form.kategori} onChange={ubah}>
                {KATEGORI.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>

              <label>Lokasi</label>
              <input
                name="lokasi"
                placeholder="Contoh: Jl. Melati RT 02/RW 05"
                value={form.lokasi}
                onChange={ubah}
                required
              />

              <label>Deskripsi</label>
              <textarea
                name="deskripsi"
                rows="4"
                placeholder="Jelaskan kondisi kerusakan"
                value={form.deskripsi}
                onChange={ubah}
                required
              />

              <label>Foto</label>
              <div className="foto-tombol">
                <label className="tombol-hijau-garis">
                  Ambil Foto
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={(e) => setFoto(e.target.files[0] || null)}
                  />
                </label>
                <label className="tombol-hijau-garis">
                  Pilih File
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => setFoto(e.target.files[0] || null)}
                  />
                </label>
              </div>
              {preview && <img className="preview" src={preview} alt="Pratinjau foto" />}

              <button type="submit" className="tombol-hijau" disabled={mengirim}>
                {mengirim ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
              {pesan && <p className={'pesan ' + pesan.tipe}>{pesan.teks}</p>}
            </form>
          </section>
        )}

        {halaman === 'admin' && (
          <section>
            {!kunci ? (
              <>
                <h2>Login Admin</h2>
                <p className="sub">Masukkan password untuk mengelola laporan.</p>
                <form onSubmit={masuk} className="panel login">
                  <label>Password admin</label>
                  <input
                    type="password"
                    placeholder="Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                  />
                  <button type="submit" className="tombol-hijau">
                    Masuk
                  </button>
                  {errorLogin && <p className="pesan err">{errorLogin}</p>}
                </form>
              </>
            ) : (
              <>
                <div className="baris-judul">
                  <div>
                    <h2>Kelola Laporan</h2>
                    <p className="sub">Ubah status laporan setelah ditangani.</p>
                  </div>
                  <button className="tombol-hijau-garis" onClick={keluar}>
                    Keluar
                  </button>
                </div>
                <Ringkasan />
                <div className="filter">
                  {['Semua', ...STATUS].map((s) => (
                    <button key={s} className={filter === s ? 'aktif' : ''} onClick={() => setFilter(s)}>
                      {s}
                    </button>
                  ))}
                </div>
                {tampil.length === 0 && <p className="kosong">Tidak ada laporan.</p>}
                {tampil.map((p) => (
                  <Kartu key={p._id} p={p} admin onUbah={ubahStatus} />
                ))}
              </>
            )}
          </section>
        )}
      </main>

      <footer className="footer">LAPAK - Layanan Aduan Publik dan Aspirasi Kawasan</footer>
    </div>
  )
}
