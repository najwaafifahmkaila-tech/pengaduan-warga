import { useEffect, useState } from 'react'

const KATEGORI = ['Jalan Rusak', 'Sampah', 'Lampu Jalan Mati', 'Lainnya']
const STATUS = ['Menunggu', 'Diproses', 'Selesai']
const KOSONG = { judul: '', kategori: KATEGORI[0], lokasi: '', deskripsi: '' }

export default function App() {
  const [data, setData] = useState([])
  const [form, setForm] = useState(KOSONG)
  const [foto, setFoto] = useState(null)
  const [pesan, setPesan] = useState('')
  const [adminKey, setAdminKey] = useState('')

  const muat = async () => {
    const res = await fetch('/api/pengaduan')
    setData(await res.json())
  }

  useEffect(() => {
    muat()
  }, [])

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const kirim = async (e) => {
    e.preventDefault()
    const formEl = e.target
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (foto) fd.append('foto', foto)

    const res = await fetch('/api/pengaduan', { method: 'POST', body: fd })
    const hasil = await res.json()

    if (res.ok) {
      setPesan('Pengaduan berhasil dikirim')
      setForm(KOSONG)
      setFoto(null)
      formEl.reset()
      muat()
    } else {
      setPesan(hasil.error || 'Gagal mengirim pengaduan')
    }
  }

  const ubahStatus = async (id, status) => {
    const res = await fetch(`/api/pengaduan/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify({ status })
    })
    if (res.ok) muat()
    else setPesan('Kunci admin salah')
  }

  return (
    <div className="container">
      <h1>Pengaduan Fasilitas Publik</h1>
      <p className="sub">Laporkan jalan rusak, sampah, atau lampu jalan mati di lingkungan Anda.</p>

      <form onSubmit={kirim} className="card">
        <h2>Kirim Pengaduan</h2>
        <input name="judul" placeholder="Judul pengaduan" value={form.judul} onChange={ubah} required />
        <select name="kategori" value={form.kategori} onChange={ubah}>
          {KATEGORI.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input name="lokasi" placeholder="Lokasi (contoh: Jl. Melati RT 02/RW 05)" value={form.lokasi} onChange={ubah} required />
        <textarea name="deskripsi" placeholder="Deskripsi masalah" rows="4" value={form.deskripsi} onChange={ubah} required />
        <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files[0])} />
        <button type="submit">Kirim</button>
        {pesan && <p className="pesan">{pesan}</p>}
      </form>

      <div className="card">
        <h2>Daftar Pengaduan</h2>
        <input
          type="password"
          placeholder="Kunci admin (khusus pengurus)"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
        />
        {data.length === 0 && <p>Belum ada pengaduan.</p>}
        {data.map((p) => (
          <div key={p._id} className="item">
            <div className="atas">
              <strong>{p.judul}</strong>
              <span className={'badge ' + p.status}>{p.status}</span>
            </div>
            <small>
              {p.kategori} | {p.lokasi} | {new Date(p.createdAt).toLocaleString('id-ID')}
            </small>
            <p>{p.deskripsi}</p>
            {p.foto && <img src={p.foto} alt={p.judul} />}
            {adminKey && (
              <select value={p.status} onChange={(e) => ubahStatus(p._id, e.target.value)}>
                {STATUS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
