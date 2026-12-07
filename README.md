# Portfolio — Ferdiansyah Dwi Agustian

Website statis (HTML + CSS + JS, tanpa build step). Library dimuat lewat CDN dengan versi dipatok:
three.js r134, Vanta.js NET 0.5.24, Rough Notation 0.5.1.

## Deploy ke Vercel (Hobby plan)

**Cara 1 — GitHub (disarankan)**
1. Upload isi folder ini ke repo GitHub.
2. vercel.com → Add New → Project → Import repo tersebut.
3. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan. Klik **Deploy**.

**Cara 2 — CLI**
```bash
npm i -g vercel
cd portfolio-ferdy
vercel --prod
```

## Yang masih perlu diisi / dicek
- Link LinkedIn sekarang mengarah ke pencarian nama. Ganti dengan URL profil asli (cari `linkedin.com/search` di `index.html`).
- Kartu organisasi "Kepala Biro Inventaris dan Kesekretarian" dan "Staff Biro Kemitraan" belum ada nama organisasi dan deskripsi (cari `TODO` di `index.html`).
